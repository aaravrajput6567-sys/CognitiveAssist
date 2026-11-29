import { describe, expect, it } from 'vitest';
import { IRRELEVANT_CHATTER } from '../config/chatterTemplates.ts';
import { HIDING_SPOTS, PROPERTY_PHRASES } from '../config/worldConfig.ts';
import { generateMysteryPuzzle } from '../engine/puzzleGenerator.ts';
import { hasUniqueSolution, spotMatchesClue } from '../engine/solver.ts';

describe('Puzzle Generator & Constraint Solver', () => {
  const deltas = [0, 0.15, 0.3, 0.5, 0.6, 0.85, 1.0];

  it('produces a unique hiding-spot solution for every delta and seed', () => {
    for (const delta of deltas) {
      for (let seed = 1; seed <= 12; seed++) {
        const puzzle = generateMysteryPuzzle({ seed: seed * 37, delta });
        expect(hasUniqueSolution(puzzle.spots, puzzle.clues, puzzle.targetSpot.id)).toBe(true);
      }
    }
  });

  it('preserves a unique solution when forgetfulNpc is enabled', () => {
    for (const delta of deltas) {
      const puzzle = generateMysteryPuzzle({ seed: 4242, delta, forgetfulNpc: true });
      expect(puzzle.forgetfulNpcId).not.toBeNull();
      const forgetfulTurn = puzzle.dialogueTurns.find((t) => t.isForgetful);
      expect(forgetfulTurn?.clues.every((c) => c.isUnreliable === true)).toBe(true);
      expect(hasUniqueSolution(puzzle.spots, puzzle.clues, puzzle.targetSpot.id)).toBe(true);
    }
  });

  it('ensures every reliable clue is strictly TRUE for the target hiding spot', () => {
    for (const delta of deltas) {
      const puzzle = generateMysteryPuzzle({ seed: 9001, delta });
      for (const clue of puzzle.clues) {
        expect(clue.isUnreliable).not.toBe(true);
        expect(spotMatchesClue(puzzle.targetSpot, clue)).toBe(true);
      }
    }
  });

  it('never leaks location, room, landmark, or spatial property info in irrelevant chatter', () => {
    const forbiddenTerms = [
      ...HIDING_SPOTS.map((s) => s.room.toLowerCase()),
      ...HIDING_SPOTS.map((s) => s.name.toLowerCase()),
      ...HIDING_SPOTS.map((s) => s.adjacentLabel?.toLowerCase() ?? '').filter(Boolean),
      ...Object.values(PROPERTY_PHRASES).map((p) => p.toLowerCase()),
    ];

    for (const line of IRRELEVANT_CHATTER) {
      const lower = line.toLowerCase();
      for (const term of forbiddenTerms) {
        expect(lower.includes(term)).toBe(false);
      }
    }
  });

  it('ensures foils never equal any true spoken clue', () => {
    for (const delta of deltas) {
      const puzzle = generateMysteryPuzzle({ seed: 777, delta });
      const trueTexts = new Set(puzzle.clues.map((c) => c.text));
      const foils = puzzle.recognitionStatements.filter((s) => s.isFoil);
      expect(foils.length).toBeGreaterThanOrEqual(1);
      for (const foil of foils) {
        expect(trueTexts.has(foil.text)).toBe(false);
      }
    }
  });

  it('only emits ADJACENT clues when delta >= 0.6', () => {
    for (let seed = 1; seed <= 15; seed++) {
      const lowDeltaPuzzle = generateMysteryPuzzle({ seed, delta: 0.5 });
      expect(lowDeltaPuzzle.clues.some((c) => c.type === 'ADJACENT')).toBe(false);
    }
  });
});
