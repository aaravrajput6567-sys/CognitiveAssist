import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';

export type HintLevel = 0 | 1 | 2 | 3;

export interface HintDecision {
  shouldEscalate: boolean;
  nextLevel: HintLevel;
  reason: 'manual' | 'consecutive_low_trials' | 'high_latency_z' | 'none';
}

/**
 * 3-tier support escalation:
 * - On manual request, OR automatically after 2 consecutive low-scoring trials
 *   OR a latency z-score > 2 against lambda_ref.
 */
export function evaluateHintEscalation(params: {
  currentHintLevel: HintLevel;
  recentTrialScores: readonly number[];
  latencyMs: number;
  lambdaRef: number;
  sigmaRef: number;
  manualRequest?: boolean;
}): HintDecision {
  const {
    currentHintLevel,
    recentTrialScores,
    latencyMs,
    lambdaRef,
    sigmaRef,
    manualRequest = false,
  } = params;

  if (currentHintLevel >= 3) {
    return { shouldEscalate: false, nextLevel: 3, reason: 'none' };
  }

  const nextLevel = Math.min(3, currentHintLevel + 1) as HintLevel;

  if (manualRequest) {
    return { shouldEscalate: true, nextLevel, reason: 'manual' };
  }

  // 2 consecutive low-scoring trials
  if (recentTrialScores.length >= DIFFICULTY_CONFIG.CONSECUTIVE_LOW_TRIALS_TRIGGER) {
    const tail = recentTrialScores.slice(-DIFFICULTY_CONFIG.CONSECUTIVE_LOW_TRIALS_TRIGGER);
    if (tail.every((s) => s < DIFFICULTY_CONFIG.LOW_TRIAL_SCORE_THRESHOLD)) {
      return { shouldEscalate: true, nextLevel, reason: 'consecutive_low_trials' };
    }
  }

  // Latency z-score > 2 against lambda_ref
  const safeSigma = Math.max(150, sigmaRef || lambdaRef * 0.35);
  const zScore = lambdaRef > 0 ? (latencyMs - lambdaRef) / safeSigma : 0;
  if (zScore > DIFFICULTY_CONFIG.LATENCY_ZSCORE_HINT_TRIGGER) {
    return { shouldEscalate: true, nextLevel, reason: 'high_latency_z' };
  }

  return { shouldEscalate: false, nextLevel: currentHintLevel, reason: 'none' };
}
