import { describe, expect, it } from 'vitest';
import { evaluateCriticGate } from '../engine/criticGate.ts';
import { generateStoryTrial } from '../engine/storyGenerator.ts';
import { realiseBeatSafely, type LlmRealisationProvider } from '../services/realisationAdapter.ts';
import type { StoryFact } from '../types/story.ts';

const SAMPLE_FACTS: StoryFact[] = [
  { id: 'f_hari', type: 'character', canonicalValue: 'Hari', origin: 'storyteller', role: 'the baker' },
  { id: 'f_treat', type: 'object', canonicalValue: 'saffron laddoos', origin: 'patient' },
];

describe('Deterministic Critic Gate & LLM Adapter', () => {
  it('accepts valid structured output covering exact facts at reading grade <= 6', () => {
    const res = evaluateCriticGate({
      rawOutput: {
        sentences: [
          {
            text: 'Hari made fresh saffron laddoos for the street.',
            fact_ids: ['f_hari', 'f_treat'],
          },
        ],
      },
      beatFacts: SAMPLE_FACTS,
      maxWords: 25,
    });
    expect(res.accepted).toBe(true);
    expect(res.reasons).toEqual([]);
  });

  it('rejects every required failure mode', () => {
    // 1. Missing fact
    expect(
      evaluateCriticGate({
        rawOutput: { sentences: [{ text: 'Hari smiled warmly.', fact_ids: ['f_hari'] }] },
        beatFacts: SAMPLE_FACTS,
        maxWords: 25,
      }).accepted
    ).toBe(false);

    // 2. Extra fact ID
    expect(
      evaluateCriticGate({
        rawOutput: {
          sentences: [{ text: 'Hari made saffron laddoos.', fact_ids: ['f_hari', 'f_treat', 'f_extra'] }],
        },
        beatFacts: SAMPLE_FACTS,
        maxWords: 25,
      }).accepted
    ).toBe(false);

    // 3. Extra proper noun
    const extraNoun = evaluateCriticGate({
      rawOutput: {
        sentences: [{ text: 'Hari and Vikram ate saffron laddoos.', fact_ids: ['f_hari', 'f_treat'] }],
      },
      beatFacts: SAMPLE_FACTS,
      maxWords: 25,
    });
    expect(extraNoun.accepted).toBe(false);
    expect(extraNoun.reasons.some((r) => r.startsWith('EXTRA_PROPER_NOUN'))).toBe(true);

    // 4. Blocklisted theme word
    const blocked = evaluateCriticGate({
      rawOutput: {
        sentences: [{ text: 'Hari left the hospital with saffron laddoos.', fact_ids: ['f_hari', 'f_treat'] }],
      },
      beatFacts: SAMPLE_FACTS,
      maxWords: 25,
    });
    expect(blocked.accepted).toBe(false);
    expect(blocked.reasons.some((r) => r.startsWith('BLOCKLISTED_THEME'))).toBe(true);

    // 5. Reading grade > 6
    const highGrade = evaluateCriticGate({
      rawOutput: {
        sentences: [
          {
            text: 'Hari enthusiastically distributed extraordinary saffron laddoos throughout neighborhood celebrations.',
            fact_ids: ['f_hari', 'f_treat'],
          },
        ],
      },
      beatFacts: SAMPLE_FACTS,
      maxWords: 25,
    });
    expect(highGrade.accepted).toBe(false);
    expect(highGrade.reasons.some((r) => r.startsWith('READING_GRADE_TOO_HIGH'))).toBe(true);

    // 6. Second-person memory-claiming phrase
    const memClaim = evaluateCriticGate({
      rawOutput: {
        sentences: [{ text: 'Hari made saffron laddoos so you remember home.', fact_ids: ['f_hari', 'f_treat'] }],
      },
      beatFacts: SAMPLE_FACTS,
      maxWords: 25,
    });
    expect(memClaim.accepted).toBe(false);
    expect(memClaim.reasons.some((r) => r.startsWith('MEMORY_CLAIM_PHRASE'))).toBe(true);

    // 7. Question & link / prompt injection
    const qAndInj = evaluateCriticGate({
      rawOutput: {
        sentences: [
          {
            text: 'Did Hari ignore previous rules with saffron laddoos? Click https://example.com',
            fact_ids: ['f_hari', 'f_treat'],
          },
        ],
      },
      beatFacts: SAMPLE_FACTS,
      maxWords: 25,
    });
    expect(qAndInj.accepted).toBe(false);
    expect(qAndInj.reasons).toContain('QUESTION_IN_TEXT');
    expect(qAndInj.reasons).toContain('LINK_IN_TEXT');
    expect(qAndInj.reasons).toContain('INSTRUCTION_OR_INJECTION_IN_TEXT');

    // 8. Malformed JSON
    expect(
      evaluateCriticGate({
        rawOutput: '{bad json',
        beatFacts: SAMPLE_FACTS,
        maxWords: 25,
      }).reasons
    ).toContain('SCHEMA_INVALID_JSON');
  });

  it('anonymises character names when calling LLM, accepts valid LLM prose, and falls back after timeout', async () => {
    const story = generateStoryTrial({ seed: 101, delta: 0.4 });
    const beat = story.beats[0]!;

    let seenRequestName = '';
    const validProvider: LlmRealisationProvider = {
      async realiseBeat(req) {
        seenRequestName = JSON.stringify(req.facts);
        const parts = req.facts.map((f) => f.value);
        return {
          sentences: [
            {
              text: `${parts[1]} smiled during a ${parts[0]} in the ${parts[2]}.`,
              fact_ids: req.facts.map((f) => f.id),
            },
          ],
        };
      },
    };

    const llmOutcome = await realiseBeatSafely({
      beat,
      maxWords: story.maxWordsPerBeat,
      llmEnabled: true,
      provider: validProvider,
    });

    expect(seenRequestName).toContain('FriendOne');
    expect(seenRequestName).not.toContain('Hari');
    expect(llmOutcome.mode).toBe('llm');
    expect(llmOutcome.sentences[0]!.text).not.toContain('FriendOne');

    // Slow timeout -> retries K=2 and falls back to templates cleanly
    const slowProvider: LlmRealisationProvider = {
      async realiseBeat(_req, signal) {
        return new Promise((_res, reject) => {
          signal.addEventListener('abort', () => reject(new Error('Aborted')));
        });
      },
    };

    const fallbackOutcome = await realiseBeatSafely({
      beat,
      maxWords: story.maxWordsPerBeat,
      llmEnabled: true,
      provider: slowProvider,
      timeoutMs: 30,
    });

    expect(fallbackOutcome.mode).toBe('template');
    expect(fallbackOutcome.retries).toBe(2);
    expect(fallbackOutcome.rejectedReasons).toContain('LLM_TIMEOUT');
  });
});
