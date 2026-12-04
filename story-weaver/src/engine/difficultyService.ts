import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import { clip01 } from './scoring.ts';

export interface DifficultyUpdateInput {
  delta_k: number;
  smoothed_CT_k: number;
  supportTriggeredTrialCount: number;
  totalTrials: number;
}

export interface DifficultyUpdateResult {
  delta_k: number;
  Delta_k: number;
  distress_k: 0 | 1;
  delta_next: number;
}

export function clipDeltaStep(step: number): number {
  return Math.min(
    DIFFICULTY_CONFIG.DELTA_STEP_MAX,
    Math.max(DIFFICULTY_CONFIG.DELTA_STEP_MIN, step)
  );
}

/**
 * Between-session asymmetric difficulty update rule:
 * Delta_k = clip(alpha_pm * (CT~_k - CT*), -0.15, +0.15)
 * delta_{k+1} = clip_[0,1](delta_k + Delta_k - 0.05 * distress_k)
 */
export function updateSessionDifficulty(input: DifficultyUpdateInput): DifficultyUpdateResult {
  const { delta_k, smoothed_CT_k, supportTriggeredTrialCount, totalTrials } = input;
  const diff = smoothed_CT_k - DIFFICULTY_CONFIG.CT_TARGET;
  const alpha = diff >= 0 ? DIFFICULTY_CONFIG.ALPHA_PLUS : DIFFICULTY_CONFIG.ALPHA_MINUS;
  const Delta_k = clipDeltaStep(alpha * diff);

  const supportRate = totalTrials > 0 ? supportTriggeredTrialCount / totalTrials : 0;
  const distress_k: 0 | 1 =
    supportRate > DIFFICULTY_CONFIG.DISTRESS_TRIAL_FRACTION_THRESHOLD ? 1 : 0;

  const rawNext = delta_k + Delta_k - DIFFICULTY_CONFIG.DISTRESS_PENALTY * distress_k;
  return {
    delta_k,
    Delta_k: Number(Delta_k.toFixed(4)),
    distress_k,
    delta_next: Number(clip01(rawNext).toFixed(4)),
  };
}

/**
 * Smaller within-session difficulty micro-adjustment between story trials.
 * Final story of each session always ends on an easy, successful note.
 */
export function microAdjustTrialDelta(params: {
  currentDelta: number;
  recentTrialScores: readonly number[];
  distressTriggeredLast: boolean;
  isFinalTrial: boolean;
}): number {
  const { currentDelta, recentTrialScores, distressTriggeredLast, isFinalTrial } = params;
  if (isFinalTrial) {
    return Number(Math.min(0.2, Math.max(0.1, currentDelta - 0.15)).toFixed(4));
  }

  const lastScore = recentTrialScores[recentTrialScores.length - 1];
  if (lastScore === undefined) return currentDelta;

  let step = 0;
  if (distressTriggeredLast) {
    step = -0.06;
  } else if (lastScore >= DIFFICULTY_CONFIG.CT_TARGET + 0.05) {
    step = 0.04;
  } else if (lastScore < DIFFICULTY_CONFIG.CT_TARGET - 0.1) {
    step = -0.06;
  }
  return Number(clip01(currentDelta + step).toFixed(4));
}
