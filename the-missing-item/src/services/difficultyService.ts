import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';

export interface DifficultyUpdateResult {
  delta_next: number;
  delta_step: number;
  distress_k: 0 | 1;
}

/**
 * Asymmetric between-session difficulty update:
 * - CT* = 0.80, alpha_plus = 0.30 (CT~ > CT*), alpha_minus = 0.60 (CT~ < CT*)
 * - Delta_k = clip(alpha_pm * (CT~_k - CT*), -0.15, +0.15)
 * - delta_{k+1} = clip_[0,1](delta_k + Delta_k - 0.05 * distress_k)
 * - distress_k = 1 if support rules fired in > 30% of trials
 */
export function updateSessionDifficulty(params: {
  delta_k: number;
  smoothed_CT_k: number;
  supportTriggeredTrialCount: number;
  totalTrials: number;
}): DifficultyUpdateResult {
  const { delta_k, smoothed_CT_k, supportTriggeredTrialCount, totalTrials } = params;

  const distressRate = totalTrials > 0 ? supportTriggeredTrialCount / totalTrials : 0;
  const distress_k: 0 | 1 = distressRate > DIFFICULTY_CONFIG.DISTRESS_TRIAL_THRESHOLD ? 1 : 0;

  const error = smoothed_CT_k - DIFFICULTY_CONFIG.CT_STAR_TARGET;
  const alpha =
    error >= 0 ? DIFFICULTY_CONFIG.ALPHA_PLUS : DIFFICULTY_CONFIG.ALPHA_MINUS;

  const unclampedStep = alpha * error;
  const delta_step = Math.max(
    DIFFICULTY_CONFIG.DELTA_STEP_MIN,
    Math.min(DIFFICULTY_CONFIG.DELTA_STEP_MAX, unclampedStep)
  );

  const rawNext =
    delta_k + delta_step - DIFFICULTY_CONFIG.DISTRESS_PENALTY * distress_k;
  const delta_next = Math.max(
    DIFFICULTY_CONFIG.MIN_DELTA,
    Math.min(DIFFICULTY_CONFIG.MAX_DELTA, Number(rawNext.toFixed(4)))
  );

  return {
    delta_next,
    delta_step: Number(delta_step.toFixed(4)),
    distress_k,
  };
}

/**
 * Smaller within-session micro-adjustment between trials.
 * Final trial is always kept gentle so the session ends warmly and successfully.
 */
export function microAdjustTrialDelta(params: {
  currentDelta: number;
  recentTrialScores: readonly number[];
  distressTriggeredLast: boolean;
  isFinalTrial: boolean;
}): number {
  const { currentDelta, recentTrialScores, distressTriggeredLast, isFinalTrial } = params;

  if (isFinalTrial) {
    return Math.min(currentDelta, DIFFICULTY_CONFIG.EASY_FINAL_DELTA);
  }

  let next = currentDelta;
  if (distressTriggeredLast) {
    next -= DIFFICULTY_CONFIG.INTER_TRIAL_STEP_DOWN;
  } else if (recentTrialScores.length >= 2) {
    const lastTwo = recentTrialScores.slice(-2);
    if (lastTwo.every((s) => s >= 0.85)) {
      next += DIFFICULTY_CONFIG.INTER_TRIAL_STEP_UP;
    } else if (lastTwo.every((s) => s < DIFFICULTY_CONFIG.LOW_TRIAL_SCORE_THRESHOLD)) {
      next -= DIFFICULTY_CONFIG.INTER_TRIAL_STEP_DOWN;
    }
  }

  return Math.max(
    DIFFICULTY_CONFIG.MIN_DELTA,
    Math.min(DIFFICULTY_CONFIG.MAX_DELTA, Number(next.toFixed(4)))
  );
}
