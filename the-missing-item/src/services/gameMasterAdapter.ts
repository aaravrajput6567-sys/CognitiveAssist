import { HIDING_SPOTS, PROPERTY_PHRASES } from '../config/worldConfig.ts';
import type { NpcDialogueTurn } from '../types/puzzle.ts';

export interface GameMasterResponse {
  turns: Array<{
    npcId: string;
    clueIds: string[];
    spokenLines: string[];
  }>;
}

export type LLMDialogueProvider = (promptPayload: {
  itemLabel: string;
  turns: Array<{
    npcId: string;
    npcName: string;
    clues: Array<{ id: string; text: string }>;
    chatter: string[];
  }>;
}) => Promise<string>;

export interface GameMasterAdapterResult {
  turns: NpcDialogueTurn[];
  usedLLM: boolean;
  fallbackReason?: string;
}

const FORBIDDEN_EXTRA_TERMS: string[] = [
  ...HIDING_SPOTS.map((s) => s.room.toLowerCase()),
  ...HIDING_SPOTS.map((s) => s.name.toLowerCase()),
  ...HIDING_SPOTS.map((s) => (s.adjacentLabel ? s.adjacentLabel.toLowerCase() : '')).filter(Boolean),
  ...Object.values(PROPERTY_PHRASES).map((p) => p.toLowerCase()),
];

/**
 * Validates that an LLM response:
 * 1. Parses as valid JSON matching the exact schema
 * 2. Matches the exact NPCs and clueIds assigned by the puzzle generator
 * 3. Contains every pre-computed clue.text verbatim
 * 4. Contains NO extra location/property facts in any non-clue lines
 */
export function validateAndApplyLLMDialogue(
  rawJson: string,
  templateTurns: readonly NpcDialogueTurn[]
): { valid: boolean; turns: NpcDialogueTurn[]; reason?: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { valid: false, turns: [...templateTurns], reason: 'Invalid JSON' };
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray((parsed as GameMasterResponse).turns)
  ) {
    return { valid: false, turns: [...templateTurns], reason: 'Missing turns array' };
  }

  const candidateTurns = (parsed as GameMasterResponse).turns;
  if (candidateTurns.length !== templateTurns.length) {
    return { valid: false, turns: [...templateTurns], reason: 'Turn count mismatch' };
  }

  const templateMap = new Map(templateTurns.map((t) => [t.npc.id, t]));
  const resultTurns: NpcDialogueTurn[] = [];

  for (const item of candidateTurns) {
    if (
      !item ||
      typeof item.npcId !== 'string' ||
      !Array.isArray(item.clueIds) ||
      !Array.isArray(item.spokenLines) ||
      item.spokenLines.some((l) => typeof l !== 'string')
    ) {
      return { valid: false, turns: [...templateTurns], reason: 'Invalid turn schema' };
    }

    const expected = templateMap.get(item.npcId);
    if (!expected) {
      return { valid: false, turns: [...templateTurns], reason: `Unknown npcId: ${item.npcId}` };
    }

    const expectedClueIds = expected.clues.map((c) => c.id).sort();
    const givenClueIds = [...item.clueIds].sort();
    if (
      expectedClueIds.length !== givenClueIds.length ||
      expectedClueIds.some((id, idx) => id !== givenClueIds[idx])
    ) {
      return { valid: false, turns: [...templateTurns], reason: 'Clue ID set mismatch' };
    }

    // Verify every expected clue fact appears verbatim
    const expectedClueTexts = new Set(expected.clues.map((c) => c.text));
    for (const clueText of expectedClueTexts) {
      if (!item.spokenLines.includes(clueText)) {
        return {
          valid: false,
          turns: [...templateTurns],
          reason: `Missing generator clue text for ${item.npcId}`,
        };
      }
    }

    // Verify non-clue lines do not invent or leak any location/property/landmark terms
    for (const line of item.spokenLines) {
      if (expectedClueTexts.has(line)) continue;
      const lower = line.toLowerCase();
      for (const term of FORBIDDEN_EXTRA_TERMS) {
        if (lower.includes(term)) {
          return {
            valid: false,
            turns: [...templateTurns],
            reason: `Unverified location term "${term}" in chatter line`,
          };
        }
      }
    }

    resultTurns.push({
      ...expected,
      spokenLines: [...item.spokenLines],
    });
  }

  return { valid: true, turns: resultTurns };
}

/**
 * Optional LLM Game Master adapter — OFF by default.
 * Always falls back cleanly to pre-computed fixed templates on failure.
 */
export class GameMasterAdapter {
  private enabled: boolean;
  private provider?: LLMDialogueProvider;

  constructor(options?: { enabled?: boolean; provider?: LLMDialogueProvider }) {
    this.enabled = Boolean(options?.enabled);
    this.provider = options?.provider;
  }

  async generateDialogue(
    itemLabel: string,
    templateTurns: readonly NpcDialogueTurn[]
  ): Promise<GameMasterAdapterResult> {
    if (!this.enabled || !this.provider) {
      return { turns: [...templateTurns], usedLLM: false };
    }

    try {
      const payload = {
        itemLabel,
        turns: templateTurns.map((t) => ({
          npcId: t.npc.id,
          npcName: t.npc.name,
          clues: t.clues.map((c) => ({ id: c.id, text: c.text })),
          chatter: [...t.chatterBefore, ...t.chatterAfter],
        })),
      };

      const raw = await this.provider(payload);
      const validation = validateAndApplyLLMDialogue(raw, templateTurns);
      if (!validation.valid) {
        return {
          turns: [...templateTurns],
          usedLLM: false,
          fallbackReason: validation.reason,
        };
      }

      return { turns: validation.turns, usedLLM: true };
    } catch {
      return {
        turns: [...templateTurns],
        usedLLM: false,
        fallbackReason: 'Provider error',
      };
    }
  }
}
