/**
 * Synthetic Learner Simulation (24 Sessions)
 * Runs a simulated learner through 24 sessions of The Missing Item and prints
 * an ASCII trajectory of difficulty delta, CT_k, and smoothed CT~_k over time.
 */

import { DIFFICULTY_CONFIG } from '../src/config/difficultyConfig.ts';
import { createPRNG } from '../src/engine/prng.ts';
import { generateMysteryPuzzle } from '../src/engine/puzzleGenerator.ts';
import {
  calculateCompositeQualityQ,
  calculatePhi,
  calculateSessionCT,
  calculateSmoothedCT,
  calculateTrialScore,
} from '../src/engine/scoring.ts';
import { updateSessionDifficulty } from '../src/services/difficultyService.ts';

function renderBar(delta: number, width = 30): string {
  const filled = Math.round(delta * width);
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled));
}

function runSimulation(sessions = 24) {
  const rng = createPRNG(20261129);
  let delta = DIFFICULTY_CONFIG.INITIAL_DELTA;
  let prevSmoothedCT: number | null = null;
  const lambdaRef = 1100;

  console.log('=== The Missing Item: 24-Session Synthetic Learner Simulation ===');
  console.log('Sess | delta_k | CT_k  | CT~_k | Distress | delta_next | Delta Trajectory');
  console.log('-----+---------+-------+-------+----------+------------+--------------------------------');

  for (let k = 1; k <= sessions; k++) {
    const trialScores: number[] = [];
    let supportCount = 0;

    // Learner skill grows modestly across sessions while facing higher delta
    const learnerSkill = Math.min(0.96, 0.72 + k * 0.012);

    for (let t = 0; t < DIFFICULTY_CONFIG.DEFAULT_SESSION_TRIALS; t++) {
      const puzzle = generateMysteryPuzzle({ seed: k * 100 + t, delta });
      const effectiveDifficulty = puzzle.delta * 0.35;
      const pSuccess = Math.max(0.35, Math.min(0.98, learnerSkill - effectiveDifficulty + (rng.next() - 0.5) * 0.12));

      const A = rng.next() < pSuccess ? 1 : 0;
      const C = Math.max(0.5, Math.min(1, pSuccess + 0.08));
      const S = Math.max(0.4, Math.min(1, pSuccess));
      const q = calculateCompositeQualityQ(A, C, S);

      const nErr = C < 0.7 ? 1 : 0;
      const h = pSuccess < 0.65 ? 2 : pSuccess < 0.78 ? 1 : 0;
      if (h > 0) supportCount++;

      const latency = lambdaRef * (1 + Math.max(0, (0.9 - pSuccess) * 0.8));
      const phi = calculatePhi(latency, lambdaRef);
      const s_i = calculateTrialScore(q, phi, nErr, h);
      trialScores.push(s_i);
    }

    const CT_k = calculateSessionCT(trialScores);
    const smoothedCT = calculateSmoothedCT(CT_k, prevSmoothedCT);
    const update = updateSessionDifficulty({
      delta_k: delta,
      smoothed_CT_k: smoothedCT,
      supportTriggeredTrialCount: supportCount,
      totalTrials: DIFFICULTY_CONFIG.DEFAULT_SESSION_TRIALS,
    });

    console.log(
      `${String(k).padStart(4)} |  ${delta.toFixed(2)}   | ${CT_k.toFixed(3)} | ${smoothedCT.toFixed(3)} |    ${update.distress_k}     |    ${update.delta_next.toFixed(2)}    | ${renderBar(update.delta_next)}`
    );

    delta = update.delta_next;
    prevSmoothedCT = smoothedCT;
  }
}

runSimulation(24);
