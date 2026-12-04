import type { CrossGameState, HopDirection, LaneRow } from '../types/game.ts';
import {
  GRID_COLS,
  PLAY_MAX_COL,
  PLAY_MIN_COL,
  WORLD_WRAP_WIDTH,
  generateLevelLanes,
} from './lanes.ts';

const HOP_DURATION_SEC = 0.13;
const WRAP_MIN_X = -2;
const WRAP_MAX_X = WRAP_MIN_X + WORLD_WRAP_WIDTH; // +11

export function createInitialGameState(params?: {
  level?: number;
  seed?: number;
  prevScore?: number;
  hearts?: number;
  status?: CrossGameState['status'];
}): CrossGameState {
  const level = params?.level ?? 1;
  const seed = params?.seed ?? 101;
  const lanes = generateLevelLanes(level, seed);

  return {
    level,
    seed,
    cols: GRID_COLS,
    lanes,
    playerX: 4,
    playerRow: 0,
    startX: 4,
    startRow: 0,
    targetX: 4,
    targetRow: 0,
    hopProgress: 1,
    queuedHop: null,
    lastSafeRow: 0,
    highestRowInLevel: 0,
    score: params?.prevScore ?? 0,
    hearts: params?.hearts ?? 3,
    maxHearts: 3,
    correctHops: 0,
    totalHops: 0,
    reactionLatenciesMs: [],
    lastHopTimestampMs: null,
    invulnerableTimer: 0,
    status: params?.status ?? 'ready',
    feedbackBanner: null,
    effects: [],
    elapsedSeconds: 0,
  };
}

function wrapObstacleX(x: number): number {
  let out = x;
  while (out >= WRAP_MAX_X) out -= WORLD_WRAP_WIDTH;
  while (out < WRAP_MIN_X) out += WORLD_WRAP_WIDTH;
  return out;
}

export function attemptHop(
  state: CrossGameState,
  dir: HopDirection,
  nowMs = Date.now()
): { state: CrossGameState; hopped: boolean } {
  if (state.status !== 'playing') {
    return { state, hopped: false };
  }

  // Buffer 1 upcoming hop if already > 45% through current hop for crisp arcade feel
  if (state.hopProgress < 1) {
    if (state.hopProgress >= 0.45 && !state.queuedHop) {
      return {
        state: { ...state, queuedHop: dir },
        hopped: false,
      };
    }
    return { state, hopped: false };
  }

  let nextX = Math.round(state.playerX);
  let nextRow = state.playerRow;

  if (dir === 'up') nextRow += 1;
  if (dir === 'down') nextRow -= 1;
  if (dir === 'left') nextX -= 1;
  if (dir === 'right') nextX += 1;

  const maxRow = state.lanes.length - 1;
  nextRow = Math.max(0, Math.min(maxRow, nextRow));
  nextX = Math.max(PLAY_MIN_COL, Math.min(PLAY_MAX_COL, nextX));

  if (nextRow === state.playerRow && nextX === Math.round(state.playerX)) {
    return { state, hopped: false };
  }

  const latency =
    state.lastHopTimestampMs !== null
      ? Math.min(8000, Math.max(120, nowMs - state.lastHopTimestampMs))
      : null;

  return {
    hopped: true,
    state: {
      ...state,
      startX: state.playerX,
      startRow: state.playerRow,
      targetX: nextX,
      targetRow: nextRow,
      hopProgress: 0,
      queuedHop: null,
      totalHops: state.totalHops + 1,
      reactionLatenciesMs:
        latency !== null
          ? [...state.reactionLatenciesMs.slice(-40), latency]
          : state.reactionLatenciesMs,
      lastHopTimestampMs: nowMs,
      feedbackBanner: null,
    },
  };
}

export function findOverlappingLog(lane: LaneRow, playerCenterX: number) {
  if (lane.type !== 'river') return null;
  for (const log of lane.items) {
    // Generous senior-friendly landing margin (+- 0.24 cells)
    if (playerCenterX >= log.x - 0.24 && playerCenterX <= log.x + log.width + 0.24) {
      return log;
    }
  }
  return null;
}

export function findCollidingVehicle(lane: LaneRow, playerCenterX: number) {
  if (lane.type !== 'road') return null;
  for (const veh of lane.items) {
    // Fair forgiving collision inset so bumper grazes feel responsive
    if (playerCenterX >= veh.x + 0.12 && playerCenterX <= veh.x + veh.width - 0.12) {
      return veh;
    }
  }
  return null;
}

function handleGentleReset(
  state: CrossGameState,
  kind: 'splash' | 'bump',
  message: string
): CrossGameState {
  const remainingHearts = Math.max(0, state.hearts - 1);
  const effects = [
    ...state.effects,
    { x: state.playerX, row: state.playerRow, ttl: 0.75, kind },
  ];

  if (remainingHearts === 0) {
    return {
      ...state,
      hearts: 0,
      status: 'game_over',
      feedbackBanner: message,
      effects,
    };
  }

  return {
    ...state,
    hearts: remainingHearts,
    playerX: 4,
    playerRow: state.lastSafeRow,
    startX: 4,
    startRow: state.lastSafeRow,
    targetX: 4,
    targetRow: state.lastSafeRow,
    hopProgress: 1,
    queuedHop: null,
    invulnerableTimer: 1.15,
    feedbackBanner: message,
    effects,
  };
}

export interface StepResult {
  state: CrossGameState;
  event: 'none' | 'landed_safe' | 'level_clear' | 'reset' | 'game_over';
}

export function stepWorld(prev: CrossGameState, rawDtSeconds: number): StepResult {
  if (prev.status !== 'playing') {
    return { state: prev, event: 'none' };
  }

  const dt = Math.min(0.05, Math.max(0, rawDtSeconds));

  // 1. Advance vehicles & river logs smoothly
  const updatedLanes = prev.lanes.map((lane) => {
    if (lane.speed === 0) return lane;
    return {
      ...lane,
      items: lane.items.map((item) => ({
        ...item,
        x: wrapObstacleX(item.x + lane.dir * lane.speed * dt),
      })),
    };
  });

  // Decay visual particles
  const effects = prev.effects
    .map((e) => ({ ...e, ttl: e.ttl - dt }))
    .filter((e) => e.ttl > 0);

  let state: CrossGameState = {
    ...prev,
    lanes: updatedLanes,
    effects,
    invulnerableTimer: Math.max(0, prev.invulnerableTimer - dt),
    elapsedSeconds: prev.elapsedSeconds + dt,
  };

  let emittedEvent: StepResult['event'] = 'none';

  // 2. Interpolate hop progress if airborne
  if (state.hopProgress < 1) {
    const nextProgress = Math.min(1, state.hopProgress + dt / HOP_DURATION_SEC);
    const landed = nextProgress >= 1;

    state = {
      ...state,
      hopProgress: nextProgress,
      playerX: landed
        ? state.targetX
        : state.startX + (state.targetX - state.startX) * nextProgress,
      playerRow: landed
        ? state.targetRow
        : state.startRow + (state.targetRow - state.startRow) * nextProgress,
    };

    if (landed) {
      const landedLane = state.lanes[state.targetRow];
      const movedHigher = state.targetRow > state.highestRowInLevel;
      const addedPoints = movedHigher ? state.targetRow - state.highestRowInLevel : 0;

      let nextSafe = state.lastSafeRow;
      if (landedLane && (landedLane.type === 'safe' || landedLane.type === 'goal')) {
        nextSafe = state.targetRow;
      }

      state = {
        ...state,
        highestRowInLevel: Math.max(state.highestRowInLevel, state.targetRow),
        score: state.score + addedPoints,
        lastSafeRow: nextSafe,
        correctHops: state.correctHops + 1,
      };
      emittedEvent = 'landed_safe';

      if (landedLane?.type === 'goal') {
        return {
          event: 'level_clear',
          state: {
            ...state,
            score: state.score + 5,
            status: 'level_clear',
            effects: [
              ...state.effects,
              { x: state.playerX, row: state.playerRow, ttl: 1.0, kind: 'sparkle' },
            ],
          },
        };
      }

      // Trigger buffered next hop immediately on landing
      if (state.queuedHop) {
        const res = attemptHop(state, state.queuedHop);
        state = res.state;
      }
    }
  }

  // 3. Ground interactions when landed
  if (state.hopProgress >= 1) {
    const lane = state.lanes[Math.round(state.playerRow)];
    const centerX = state.playerX + 0.5;

    if (lane?.type === 'river') {
      const log = findOverlappingLog(lane, centerX);
      if (log) {
        const driftedX = state.playerX + lane.dir * lane.speed * dt;
        // Carry mascot cleanly while staying inside river bank bounds
        if (driftedX < PLAY_MIN_COL - 0.35 || driftedX > PLAY_MAX_COL + 0.35) {
          if (state.invulnerableTimer <= 0) {
            const reset = handleGentleReset(state, 'splash', 'Reached the bank edge — back to the median!');
            return {
              state: reset,
              event: reset.status === 'game_over' ? 'game_over' : 'reset',
            };
          }
        } else {
          state = { ...state, playerX: driftedX };
        }
      } else if (state.invulnerableTimer <= 0) {
        const reset = handleGentleReset(state, 'splash', 'Splash! Aim for the wooden logs.');
        return {
          state: reset,
          event: reset.status === 'game_over' ? 'game_over' : 'reset',
        };
      }
    } else if (lane?.type === 'road' && state.invulnerableTimer <= 0) {
      const hit = findCollidingVehicle(lane, centerX);
      if (hit) {
        const reset = handleGentleReset(state, 'bump', 'Close dodge! Back on the safe strip.');
        return {
          state: reset,
          event: reset.status === 'game_over' ? 'game_over' : 'reset',
        };
      }
    }
  }

  return { state, event: emittedEvent };
}
