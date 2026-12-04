import { describe, expect, it } from 'vitest';
import {
  attemptHop,
  createInitialGameState,
  findCollidingVehicle,
  findOverlappingLog,
  stepWorld,
} from '../engine/gamePhysics.ts';
import { GRID_COLS, generateLevelLanes } from '../engine/lanes.ts';

describe('Cross The Road — Lanes, Log Riding, Collisions & Scoring', () => {
  it('generates deterministic 12-row crossing lanes across levels', () => {
    const a = generateLevelLanes(1, 101);
    const b = generateLevelLanes(1, 101);
    expect(a.length).toBe(12);
    expect(a[0]?.type).toBe('safe');
    expect(a[11]?.type).toBe('goal');
    expect(a).toEqual(b);

    const lvl3 = generateLevelLanes(3, 101);
    expect(lvl3[1]!.speed).toBeGreaterThan(a[1]!.speed);
  });

  it('hops step-by-step and increments score when advancing to new rows', () => {
    let state = createInitialGameState({ level: 1, seed: 101, status: 'playing' });
    expect(state.score).toBe(0);
    expect(state.playerRow).toBe(0);

    // Put a wide log directly in front on row 1 so hop lands safely
    state.lanes[1]!.items = [
      { id: 'test_log', x: 2.5, width: 3.5, color: '#B45309', accentColor: '#FDE68A' },
    ];

    const hopRes = attemptHop(state, 'up', 1000);
    expect(hopRes.hopped).toBe(true);
    state = hopRes.state;

    // Step through the 130ms hop in 3 frames
    for (let i = 0; i < 4; i++) {
      state = stepWorld(state, 0.045).state;
    }

    expect(state.playerRow).toBe(1);
    expect(state.score).toBe(1);
    expect(state.hopProgress).toBe(1);
  });

  it('carries player smoothly when standing on a moving river log and resets gently in open water', () => {
    let state = createInitialGameState({ level: 1, seed: 101, status: 'playing' });
    state.playerRow = 1;
    state.targetRow = 1;
    state.playerX = 4;
    state.targetX = 4;
    state.hopProgress = 1;
    state.lanes[1]!.dir = 1;
    state.lanes[1]!.speed = 2.0;
    state.lanes[1]!.items = [
      { id: 'log_wide', x: 3.0, width: 3.0, color: '#B45309', accentColor: '#FDE68A' },
    ];

    const startX = state.playerX;
    state = stepWorld(state, 0.05).state;
    expect(state.playerX).toBeGreaterThan(startX);

    // Move log far away -> splash resets player softly to lastSafeRow and decrements 1 heart
    state.lanes[1]!.items = [
      { id: 'log_far', x: 9.5, width: 1.5, color: '#B45309', accentColor: '#FDE68A' },
    ];
    const splashRes = stepWorld(state, 0.02);
    expect(splashRes.event).toBe('reset');
    expect(splashRes.state.hearts).toBe(2);
    expect(splashRes.state.playerRow).toBe(0);
  });

  it('detects vehicle collisions and reaches level clear on row 11', () => {
    const lanes = generateLevelLanes(1, 55);
    lanes[4]!.items = [{ id: 'car1', x: 3.5, width: 1.5, color: '#38BDF8', accentColor: '#FFF' }];
    expect(findCollidingVehicle(lanes[4]!, 4.2)).not.toBeNull();
    expect(findCollidingVehicle(lanes[4]!, 1.5)).toBeNull();
    expect(findOverlappingLog(lanes[1]!, -99)).toBeNull();

    let state = createInitialGameState({ level: 1, seed: 55, status: 'playing' });
    state.playerRow = 10;
    state.targetRow = 10;
    state.playerX = 4;
    state.targetX = 4;
    state.lanes[10]!.items = []; // clear road

    state = attemptHop(state, 'up', 2000).state;
    let cleared = false;
    for (let i = 0; i < 6; i++) {
      const res = stepWorld(state, 0.04);
      state = res.state;
      if (res.event === 'level_clear') cleared = true;
    }

    expect(cleared).toBe(true);
    expect(state.status).toBe('level_clear');
    expect(GRID_COLS).toBe(9);
  });
});
