import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import { evaluateCriticGate, type CriticPayload } from '../engine/criticGate.ts';
import type { InstantiatedBeat, StoryFact } from '../types/story.ts';

export interface StructuredRealisationRequest {
  beat_id: string;
  facts: Array<{ id: string; type: string; value: string }>;
  style: {
    max_words: number;
    reading_grade: '<=6';
    tone: 'warm';
  };
}

export interface LlmRealisationProvider {
  realiseBeat: (
    request: StructuredRealisationRequest,
    signal: AbortSignal
  ) => Promise<unknown>;
}

export interface RealisationOutcome {
  sentences: Array<{ text: string; factIds: string[] }>;
  mode: 'template' | 'llm';
  rejectedReasons: string[];
  retries: number;
}

const NEUTRAL_TOKENS = ['FriendOne', 'FriendTwo', 'FriendThree'] as const;

/**
 * Default pluggable provider talking only to CognitiveAssist's local FastAPI proxy endpoint.
 * Never holds or receives API keys on the client.
 */
export const fastApiProxyProvider: LlmRealisationProvider = {
  async realiseBeat(request, signal) {
    const res = await fetch('/api/story-weaver/realise', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal,
    });
    if (!res.ok) {
      throw new Error(`Proxy HTTP ${res.status}`);
    }
    return res.json();
  },
};

function anonymiseBeatFacts(facts: readonly StoryFact[]): {
  safeFacts: StoryFact[];
  tokenToReal: Map<string, string>;
} {
  const safeFacts: StoryFact[] = [];
  const tokenToReal = new Map<string, string>();
  let charIdx = 0;

  for (const f of facts) {
    if (f.type === 'character') {
      const token = NEUTRAL_TOKENS[charIdx] ?? `Friend${charIdx + 1}`;
      charIdx++;
      tokenToReal.set(token, f.canonicalValue);
      safeFacts.push({
        ...f,
        canonicalValue: token,
      });
    } else {
      safeFacts.push(f);
    }
  }
  return { safeFacts, tokenToReal };
}

function restoreNeutralTokens(text: string, tokenToReal: ReadonlyMap<string, string>): string {
  let out = text;
  for (const [token, realName] of tokenToReal.entries()) {
    out = out.replace(new RegExp(`\\b${token}\\b`, 'g'), realName);
  }
  return out;
}

async function callWithTimeout<T>(
  promiseFactory: (signal: AbortSignal) => Promise<T>,
  timeoutMs: number
): Promise<T> {
  const controller = new AbortController();
  let timerId: ReturnType<typeof setTimeout> | undefined;

  try {
    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timerId = setTimeout(() => {
        controller.abort();
        reject(new Error('LLM_TIMEOUT'));
      }, timeoutMs);
    });
    return await Promise.race([promiseFactory(controller.signal), timeoutPromise]);
  } finally {
    if (timerId !== undefined) clearTimeout(timerId);
  }
}

/**
 * Always-on realisation pipeline:
 * 1) If LLM mode is ON and provider is configured, anonymises character names,
 *    requests structured JSON within <= 4s, validates via Critic Gate, retrying up to K=2.
 * 2) Falls back cleanly to template prose, also validated through Critic Gate.
 */
export async function realiseBeatSafely(params: {
  beat: InstantiatedBeat;
  maxWords: number;
  llmEnabled: boolean;
  provider?: LlmRealisationProvider;
  timeoutMs?: number;
}): Promise<RealisationOutcome> {
  const {
    beat,
    maxWords,
    llmEnabled,
    provider = fastApiProxyProvider,
    timeoutMs = DIFFICULTY_CONFIG.LLM_TIMEOUT_MS,
  } = params;

  const rejectedReasons: string[] = [];
  let retries = 0;

  if (llmEnabled) {
    const { safeFacts, tokenToReal } = anonymiseBeatFacts(beat.facts);
    const req: StructuredRealisationRequest = {
      beat_id: beat.beatId,
      facts: safeFacts.map((f) => ({ id: f.id, type: f.type, value: f.canonicalValue })),
      style: {
        max_words: maxWords,
        reading_grade: '<=6',
        tone: 'warm',
      },
    };

    const maxAttempts = 1 + DIFFICULTY_CONFIG.LLM_MAX_RETRIES;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      if (attempt > 0) retries++;
      try {
        const raw = await callWithTimeout((sig) => provider.realiseBeat(req, sig), timeoutMs);
        const critic = evaluateCriticGate({
          rawOutput: raw,
          beatFacts: safeFacts,
          maxWords,
        });

        if (critic.accepted) {
          const payload = (typeof raw === 'string' ? JSON.parse(raw) : raw) as CriticPayload;
          const restored = payload.sentences.map((s) => ({
            text: restoreNeutralTokens(s.text, tokenToReal),
            factIds: s.fact_ids,
          }));
          return {
            sentences: restored,
            mode: 'llm',
            rejectedReasons,
            retries,
          };
        }

        rejectedReasons.push(...critic.reasons);
      } catch (err) {
        const reason = err instanceof Error ? err.message : 'LLM_CALL_ERROR';
        rejectedReasons.push(reason);
      }
    }
  }

  // Fallback (or default template mode): validate template output through Critic Gate too
  const templatePayload: CriticPayload = {
    sentences: beat.realisedSentences.map((s) => ({
      text: s.text,
      fact_ids: s.factIds,
    })),
  };

  const templateCheck = evaluateCriticGate({
    rawOutput: templatePayload,
    beatFacts: beat.facts,
    maxWords,
  });

  if (!templateCheck.accepted) {
    rejectedReasons.push(...templateCheck.reasons.map((r) => `TEMPLATE_WARN:${r}`));
  }

  return {
    sentences: beat.realisedSentences,
    mode: 'template',
    rejectedReasons,
    retries,
  };
}
