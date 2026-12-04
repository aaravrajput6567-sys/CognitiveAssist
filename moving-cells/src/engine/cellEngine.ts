import { mulberry32, shuffleArray } from './prng';
import type { CellItem, GridCoord, LevelSpec, PuzzleRound, TapOutcome } from '../types/game';

export const TRIALS_PER_ROUND = 4;

const NEIGHBOR_DELTAS: readonly GridCoord[] = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 },
  { row: -1, col: -1 },
  { row: -1, col: 1 },
  { row: 1, col: -1 },
  { row: 1, col: 1 },
];

export function getLevelSpec(level: number): LevelSpec {
  const safeLevel = Math.max(1, level);
  if (safeLevel === 1) {
    return {
      level: 1,
      cols: 5,
      rows: 5,
      tileCount: 4,
      targetCount: 1,
      moveSteps: 2,
      memorizeMs: 2500,
      stepDurationMs: 1350,
    };
  }
  if (safeLevel === 2) {
    return {
      level: 2,
      cols: 5,
      rows: 5,
      tileCount: 4,
      targetCount: 2,
      moveSteps: 2,
      memorizeMs: 2600,
      stepDurationMs: 1300,
    };
  }
  if (safeLevel === 3) {
    return {
      level: 3,
      cols: 5,
      rows: 5,
      tileCount: 6,
      targetCount: 2,
      moveSteps: 3,
      memorizeMs: 2600,
      stepDurationMs: 1200,
    };
  }
  if (safeLevel === 4) {
    return {
      level: 4,
      cols: 5,
      rows: 5,
      tileCount: 6,
      targetCount: 3,
      moveSteps: 3,
      memorizeMs: 2700,
      stepDurationMs: 1150,
    };
  }
  const tileCount = safeLevel === 5 ? 8 : 9;
  const targetCount = Math.min(4, 3 + Math.floor((safeLevel - 5) / 2));
  const moveSteps = Math.min(5, 3 + Math.floor((safeLevel - 4) / 2));
  const stepDurationMs = Math.max(920, 1150 - (safeLevel - 4) * 45);
  return {
    level: safeLevel,
    cols: 5,
    rows: 5,
    tileCount,
    targetCount,
    moveSteps,
    memorizeMs: 2800,
    stepDurationMs,
  };
}

function getInitialSlots(tileCount: number): GridCoord[] {
  if (tileCount <= 4) {
    // Classic centered 2x2 starting cluster matching the visual guide
    return [
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 2, col: 1 },
      { row: 2, col: 2 },
    ];
  }
  if (tileCount <= 6) {
    // Centered 2x3 starting cluster
    return [
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
      { row: 2, col: 1 },
      { row: 2, col: 2 },
      { row: 2, col: 3 },
    ];
  }
  if (tileCount <= 8) {
    // 3x3 minus center
    return [
      { row: 1, col: 1 },
      { row: 1, col: 2 },
      { row: 1, col: 3 },
      { row: 2, col: 1 },
      { row: 2, col: 3 },
      { row: 3, col: 1 },
      { row: 3, col: 2 },
      { row: 3, col: 3 },
    ];
  }
  // Full 3x3 centered block
  return [
    { row: 1, col: 1 },
    { row: 1, col: 2 },
    { row: 1, col: 3 },
    { row: 2, col: 1 },
    { row: 2, col: 2 },
    { row: 2, col: 3 },
    { row: 3, col: 1 },
    { row: 3, col: 2 },
    { row: 3, col: 3 },
  ];
}

function coordKey(c: GridCoord): string {
  return `${c.row},${c.col}`;
}

export function generatePuzzleRound(
  level: number,
  seed: number,
  trialIndex = 0
): PuzzleRound {
  const spec = getLevelSpec(level);
  const rng = mulberry32(seed + level * 1009 + trialIndex * 97);
  const startSlots = getInitialSlots(spec.tileCount);

  const indices = shuffleArray(
    startSlots.map((_, idx) => idx),
    rng
  );
  const targetSet = new Set(indices.slice(0, spec.targetCount));

  const trajectories: GridCoord[][] = startSlots.map((slot) => [{ ...slot }]);

  for (let step = 0; step < spec.moveSteps; step++) {
    const currentPositions = trajectories.map((t) => t[t.length - 1]);
    const nextPositions = currentPositions.map((p) => ({ ...p }));
    const occupied = new Set(currentPositions.map(coordKey));
    const movedIndices = new Set<number>();

    // Gentle pacing: either slide 1 cell (up to 2 at level 5+) OR perform 1 adjacent pair swap per step.
    const preferSlide = step % 2 === 0;
    const maxSlides = spec.level >= 5 ? 2 : 1;

    if (preferSlide) {
      const order = shuffleArray(
        currentPositions.map((_, idx) => idx),
        rng
      );
      let slidesDone = 0;
      for (const idx of order) {
        if (slidesDone >= maxSlides) break;
        if (movedIndices.has(idx)) continue;
        const pos = currentPositions[idx];
        const deltas = shuffleArray([...NEIGHBOR_DELTAS], rng);
        for (const d of deltas) {
          const nr = pos.row + d.row;
          const nc = pos.col + d.col;
          if (nr < 0 || nr >= spec.rows || nc < 0 || nc >= spec.cols) continue;
          const key = `${nr},${nc}`;
          if (!occupied.has(key)) {
            occupied.delete(coordKey(pos));
            occupied.add(key);
            nextPositions[idx] = { row: nr, col: nc };
            movedIndices.add(idx);
            slidesDone++;
            break;
          }
        }
      }
    }

    // Only swap if this isn't a slide step (or if no slide could occur); swap adjacent neighbors only
    if (movedIndices.size === 0) {
      const candidateOrder = shuffleArray(
        currentPositions.map((_, idx) => idx),
        rng
      );

      for (const aIdx of candidateOrder) {
        const aPos = nextPositions[aIdx];
        const partners = candidateOrder.filter((bIdx) => {
          if (bIdx === aIdx) return false;
          const bPos = nextPositions[bIdx];
          const dr = Math.abs(aPos.row - bPos.row);
          const dc = Math.abs(aPos.col - bPos.col);
          return Math.max(dr, dc) === 1;
        });

        if (partners.length > 0) {
          const bIdx = partners[0];
          const tmp = { ...nextPositions[aIdx] };
          nextPositions[aIdx] = { ...nextPositions[bIdx] };
          nextPositions[bIdx] = tmp;
          movedIndices.add(aIdx);
          movedIndices.add(bIdx);
          break;
        }
      }
    }

    nextPositions.forEach((pos, idx) => {
      trajectories[idx].push(pos);
    });
  }

  const cells: CellItem[] = trajectories.map((traj, idx) => ({
    id: `cell-${level}-${trialIndex}-${idx}`,
    isTarget: targetSet.has(idx),
    trajectory: traj,
  }));

  return {
    id: `round-${level}-${trialIndex}-${seed}`,
    spec,
    cells,
  };
}

export function evaluateCellTap(
  cell: Pick<CellItem, 'id' | 'isTarget'>,
  alreadyFoundIds: ReadonlySet<string>
): TapOutcome {
  if (alreadyFoundIds.has(cell.id)) {
    return {
      correct: false,
      alreadyPicked: true,
      pointsAwarded: 0,
      feedbackText: 'Already found that one!',
    };
  }
  if (cell.isTarget) {
    return {
      correct: true,
      alreadyPicked: false,
      pointsAwarded: 20,
      feedbackText: 'Nice spot!',
    };
  }
  return {
    correct: false,
    alreadyPicked: false,
    pointsAwarded: 0,
    feedbackText: 'Close — try another tile',
  };
}
