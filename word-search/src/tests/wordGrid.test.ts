import { describe, expect, it } from 'vitest';
import {
  generateWordSearchPuzzle,
  matchWordFromSelection,
  resolveStraightLineCells,
} from '../engine/wordGridGenerator.ts';

describe('Word Search Generator & Selection Line Snap', () => {
  it('places all target words cleanly inside the grid for levels 1..4', () => {
    for (const lvl of [1, 2, 3, 4]) {
      for (const seed of [11, 22, 33, 44]) {
        const puzzle = generateWordSearchPuzzle(lvl, seed);
        expect(puzzle.words.length).toBeGreaterThanOrEqual(3);

        for (const pw of puzzle.words) {
          const readBack = pw.cells.map((c) => puzzle.grid[c.row]![c.col]!).join('');
          expect(readBack).toBe(pw.word);
        }
      }
    }
  });

  it('snaps drag/tap coordinates cleanly to horizontal, vertical, and diagonal lines', () => {
    const horiz = resolveStraightLineCells({ row: 4, col: 1 }, { row: 4, col: 3 }, 5);
    expect(horiz).toEqual([
      { row: 4, col: 1 },
      { row: 4, col: 2 },
      { row: 4, col: 3 },
    ]);

    const vert = resolveStraightLineCells({ row: 2, col: 3 }, { row: 4, col: 3 }, 5);
    expect(vert).toEqual([
      { row: 2, col: 3 },
      { row: 3, col: 3 },
      { row: 4, col: 3 },
    ]);

    const diag = resolveStraightLineCells({ row: 0, col: 0 }, { row: 2, col: 2 }, 5);
    expect(diag).toEqual([
      { row: 0, col: 0 },
      { row: 1, col: 1 },
      { row: 2, col: 2 },
    ]);
  });

  it('matches both forward and reversed selections without duplicate re-matching', () => {
    const puzzle = generateWordSearchPuzzle(1, 101);
    const target = puzzle.words[0]!;

    const forwardHit = matchWordFromSelection(puzzle, target.cells);
    expect(forwardHit?.word).toBe(target.word);

    const reversedCells = [...target.cells].reverse();
    const backwardHit = matchWordFromSelection(puzzle, reversedCells);
    expect(backwardHit?.word).toBe(target.word);

    target.found = true;
    expect(matchWordFromSelection(puzzle, target.cells)).toBeNull();
  });
});
