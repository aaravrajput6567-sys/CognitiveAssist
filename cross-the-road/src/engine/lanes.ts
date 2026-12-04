import type { LaneRow, MovingObstacle, VehicleKind } from '../types/game.ts';
import { createPRNG } from './prng.ts';

export const GRID_COLS = 9; // cols 0 and 8 are leafy hedge borders; playable cols 1..7
export const PLAY_MIN_COL = 1;
export const PLAY_MAX_COL = 7;
export const WORLD_WRAP_WIDTH = 13; // -2 to +11 wrapping track

const VEHICLE_PALETTES: Array<{ body: string; accent: string; kind: VehicleKind; width: number }> = [
  { body: '#F4B840', accent: '#FFFDF8', kind: 'auto', width: 1.35 },
  { body: '#38BDF8', accent: '#E0F2FE', kind: 'car', width: 1.55 },
  { body: '#8FC975', accent: '#FEF08A', kind: 'auto', width: 1.35 },
  { body: '#FB7185', accent: '#FFF1F2', kind: 'van', width: 1.85 },
  { body: '#A78BFA', accent: '#F3E8FF', kind: 'car', width: 1.55 },
];

function createLogsForRow(row: number, level: number, _dir: 1 | -1, seedOffset: number): MovingObstacle[] {
  const rng = createPRNG(seedOffset + row * 97);
  const count = level >= 4 ? 3 : 3;
  const spacing = WORLD_WRAP_WIDTH / count;
  const logWidth = level <= 2 ? 2.55 : level <= 4 ? 2.25 : 2.0;

  return Array.from({ length: count }, (_, idx) => ({
    id: `log_${row}_${idx}`,
    x: -2 + idx * spacing + rng.next() * 0.45,
    width: logWidth,
    color: '#B45309',
    accentColor: '#FDE68A',
  }));
}

function createVehiclesForRow(row: number, level: number, dir: 1 | -1, seedOffset: number): MovingObstacle[] {
  const rng = createPRNG(seedOffset + row * 131 + (dir > 0 ? 1 : 2));
  const count = level >= 3 ? 3 : 2;
  const spacing = WORLD_WRAP_WIDTH / count;

  return Array.from({ length: count }, (_, idx) => {
    const spec = rng.pick(VEHICLE_PALETTES);
    return {
      id: `veh_${row}_${idx}`,
      x: -2 + idx * spacing + rng.next() * 0.6,
      width: spec.width,
      color: spec.body,
      accentColor: spec.accent,
      vehicleKind: spec.kind,
    };
  });
}

/**
 * Generates a gentle, balanced 12-row crossing course for a given level and seed.
 */
export function generateLevelLanes(level: number, seed: number): LaneRow[] {
  const rng = createPRNG(seed + level * 7919);
  const speedScale = 1 + Math.min(0.85, (level - 1) * 0.14);

  const riverSlow = 1.05 * speedScale;
  const riverFast = 1.38 * speedScale;
  const roadSlow = 1.45 * speedScale;
  const roadMed = 1.9 * speedScale;

  const pattern: Array<{ type: LaneRow['type']; dir: 1 | -1; speed: number }> = [
    { type: 'safe', dir: 1, speed: 0 }, // Row 0: Start zone
    { type: 'river', dir: 1, speed: riverSlow }, // Row 1: Log stream 1
    { type: 'river', dir: -1, speed: riverFast }, // Row 2: Log stream 2
    { type: 'safe', dir: 1, speed: 0 }, // Row 3: Checkered safe median
    { type: 'road', dir: 1, speed: roadSlow }, // Row 4: Road lane 1
    { type: 'road', dir: -1, speed: roadMed }, // Row 5: Road lane 2
    { type: 'safe', dir: 1, speed: 0 }, // Row 6: Checkered safe median
    { type: 'river', dir: -1, speed: riverSlow }, // Row 7: Log stream 3
    { type: 'river', dir: 1, speed: riverFast }, // Row 8: Log stream 4
    { type: 'safe', dir: 1, speed: 0 }, // Row 9: Checkered median before road
    { type: 'road', dir: rng.next() > 0.5 ? 1 : -1, speed: roadMed }, // Row 10: Final crossing
    { type: 'goal', dir: 1, speed: 0 }, // Row 11: Goal banner
  ];

  return pattern.map((spec, row) => {
    let items: MovingObstacle[] = [];
    if (spec.type === 'river') {
      items = createLogsForRow(row, level, spec.dir, seed);
    } else if (spec.type === 'road') {
      items = createVehiclesForRow(row, level, spec.dir, seed);
    }
    return {
      row,
      type: spec.type,
      dir: spec.dir,
      speed: spec.speed,
      items,
    };
  });
}
