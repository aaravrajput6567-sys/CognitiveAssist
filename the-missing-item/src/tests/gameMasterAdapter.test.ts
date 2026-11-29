import { describe, expect, it } from 'vitest';
import { generateMysteryPuzzle } from '../engine/puzzleGenerator.ts';
import { GameMasterAdapter, validateAndApplyLLMDialogue } from '../services/gameMasterAdapter.ts';

describe('LLM Game Master Adapter Validation & Fallback', () => {
  it('rejects any LLM output with modified, missing, or invented clue/location facts', async () => {
    const puzzle = generateMysteryPuzzle({ seed: 123, delta: 0.4 });
    const templateTurns = puzzle.dialogueTurns;

    // 1. Tampered clue text
    const badCluePayload = JSON.stringify({
      turns: templateTurns.map((t) => ({
        npcId: t.npc.id,
        clueIds: t.clues.map((c) => c.id),
        spokenLines: ['I secretly changed the clue!'],
      })),
    });
    const res1 = validateAndApplyLLMDialogue(badCluePayload, templateTurns);
    expect(res1.valid).toBe(false);

    // 2. Sneaky extra room mention in chatter
    const leakedRoomPayload = JSON.stringify({
      turns: templateTurns.map((t) => ({
        npcId: t.npc.id,
        clueIds: t.clues.map((c) => c.id),
        spokenLines: ['By the way I walked near the Kitchen earlier.', ...t.clues.map((c) => c.text)],
      })),
    });
    const res2 = validateAndApplyLLMDialogue(leakedRoomPayload, templateTurns);
    expect(res2.valid).toBe(false);

    // 3. Adapter falls back cleanly to templates
    const adapter = new GameMasterAdapter({
      enabled: true,
      provider: async () => badCluePayload,
    });
    const result = await adapter.generateDialogue(puzzle.item.label, templateTurns);
    expect(result.usedLLM).toBe(false);
    expect(result.turns).toEqual(templateTurns);
  });

  it('accepts valid JSON matching exact generator clue facts and harmless chatter', async () => {
    const puzzle = generateMysteryPuzzle({ seed: 456, delta: 0.3 });
    const validPayload = JSON.stringify({
      turns: puzzle.dialogueTurns.map((t) => ({
        npcId: t.npc.id,
        clueIds: t.clues.map((c) => c.id),
        spokenLines: ['Namaste! What a bright morning.', ...t.clues.map((c) => c.text)],
      })),
    });

    const adapter = new GameMasterAdapter({
      enabled: true,
      provider: async () => validPayload,
    });
    const result = await adapter.generateDialogue(puzzle.item.label, puzzle.dialogueTurns);
    expect(result.usedLLM).toBe(true);
    expect(result.turns[0]!.spokenLines[0]).toBe('Namaste! What a bright morning.');
  });
});
