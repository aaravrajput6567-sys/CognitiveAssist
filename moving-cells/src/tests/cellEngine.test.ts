import { describe, expect, it } from 'vitest';
import { evaluateCellTap, generatePuzzleRound, getLevelSpec } from '../engine/cellEngine';

describe('cellEngine', () => {
  it('scales target count and tile count monotonically across levels', () => {
    const l1 = getLevelSpec(1);
    const l3 = getLevelSpec(3);
    const l5 = getLevelSpec(5);

    expect(l1.tileCount).toBe(4);
    expect(l1.targetCount).toBe(1);
    expect(l3.targetCount).toBe(2);
    expect(l5.tileCount).toBeGreaterThanOrEqual(8);
    expect(l5.targetCount).toBeGreaterThanOrEqual(3);
  });

  it('produces non-overlapping positions at every step of the trajectory', () => {
    for (let level = 1; level <= 5; level++) {
      const round = generatePuzzleRound(level, 4242, level);
      expect(round.cells).toHaveLength(round.spec.tileCount);
      expect(round.cells.filter((c) => c.isTarget)).toHaveLength(round.spec.targetCount);

      const stepCount = round.spec.moveSteps + 1;
      for (let s = 0; s < stepCount; s++) {
        const seen = new Set<string>();
        for (const cell of round.cells) {
          expect(cell.trajectory).toHaveLength(stepCount);
          const pos = cell.trajectory[s];
          expect(pos.row).toBeGreaterThanOrEqual(0);
          expect(pos.row).toBeLessThan(round.spec.rows);
          expect(pos.col).toBeGreaterThanOrEqual(0);
          expect(pos.col).toBeLessThan(round.spec.cols);

          const key = `${pos.row},${pos.col}`;
          expect(seen.has(key)).toBe(false);
          seen.add(key);
        }
      }
    }
  });

  it('evaluates target picks and misses without duplicate awards', () => {
    const found = new Set<string>();
    const targetHit = evaluateCellTap({ id: 'c1', isTarget: true }, found);
    expect(targetHit.correct).toBe(true);
    expect(targetHit.pointsAwarded).toBe(20);

    found.add('c1');
    const duplicate = evaluateCellTap({ id: 'c1', isTarget: true }, found);
    expect(duplicate.alreadyPicked).toBe(true);
    expect(duplicate.pointsAwarded).toBe(0);

    const miss = evaluateCellTap({ id: 'c2', isTarget: false }, found);
    expect(miss.correct).toBe(false);
    expect(miss.pointsAwarded).toBe(0);
  });
});
