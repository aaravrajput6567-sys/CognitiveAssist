/**
 * 24-session synthetic learner trajectory simulation for Story Weaver.
 * Models a participant with gradual familiarisation and natural session-to-session variability.
 */
import { DIFFICULTY_CONFIG } from '../src/config/difficultyConfig.ts';
import { microAdjustTrialDelta, updateSessionDifficulty } from '../src/engine/difficultyService.ts';
import { createPRNG } from '../src/engine/prng.ts';
import {
  calculateCompositeQualityQ,
  calculatePhi,
  calculateSessionCT,
  calculateSmoothedCT,
  calculateTrialScore,
} from '../src/engine/scoring.ts';

const SESSIONS = 24;
const TRIALS_PER_SESSION = 4;
const LAMBDA_REF = 1200;
const rng = createPRNG(202611);

let delta = DIFFICULTY_CONFIG.INITIAL_DELTA;
let prevSmoothedCT: number | null = null;

console.log('Story Weaver — 24-Session Synthetic Learner Trajectory');
console.log('Session | delta_k |   CT_k |  CT~_k | Distress | delta_next | Delta Trajectory');
console.log('--------+---------+--------+--------+----------+------------+-----------------');

for (let k = 1; k <= SESSIONS; k++) {
  let trialDelta = delta;
  const sScores: number[] = [];
  let supportCount = 0;

  // Baseline capability gently improves slightly early on, balanced against increasing delta
  const skillOffset = Math.min(0.18, (k - 1) * 0.015);

  for (let i = 0; i < TRIALS_PER_SESSION; i++) {
    const noise = (rng.next() - 0.5) * 0.14;
    const baseD = Math.min(1, Math.max(0.45, 0.86 - 0.25 * trialDelta + skillOffset + noise));
    const baseO = DIFFICULTY_CONFIG.isOrderTaskEnabled(trialDelta)
      ? Math.min(1, Math.max(0.4, 0.84 - 0.28 * trialDelta + skillOffset + noise))
      : null;

    const q = calculateCompositeQualityQ(baseD, baseO);
    const latency = LAMBDA_REF * (0.95 + 0.35 * trialDelta + rng.next() * 0.18);
    const phi = calculatePhi(latency, LAMBDA_REF);
    const intrusions = trialDelta >= 0.5 && rng.next() < 0.28 ? 1 : 0;
    const hintLevel = q < 0.65 ? 2 : 0;
    if (hintLevel > 0) supportCount++;

    const s_i = calculateTrialScore({
      q_i: q,
      phi_i: phi,
      n_err_i: intrusions,
      h_i: hintLevel,
    });
    sScores.push(s_i);

    trialDelta = microAdjustTrialDelta({
      currentDelta: trialDelta,
      recentTrialScores: sScores,
      distressTriggeredLast: hintLevel > 0,
      isFinalTrial: i === TRIALS_PER_SESSION - 2,
    });
  }

  const CT_k = calculateSessionCT(sScores);
  const smoothed = calculateSmoothedCT(CT_k, prevSmoothedCT);
  const update = updateSessionDifficulty({
    delta_k: delta,
    smoothed_CT_k: smoothed,
    supportTriggeredTrialCount: supportCount,
    totalTrials: TRIALS_PER_SESSION,
  });

  const barLen = Math.round(delta * 20);
  const bar = '#'.repeat(barLen).padEnd(20, '.');
  console.log(
    `   S${String(k).padStart(2, '0')}  |  ${delta.toFixed(3)}  | ${CT_k.toFixed(3)} | ${smoothed.toFixed(3)} |    ${update.distress_k}     |   ${update.delta_next.toFixed(3)}    | [${bar}]`
  );

  delta = update.delta_next;
  prevSmoothedCT = smoothed;
}
