import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import type { HintLevel } from '../types/session.ts';

export interface HintEscalationDecision {
  shouldEscalate: boolean;
  nextLevel: HintLevel;
  reason: 'manual' | 'consecutive_low_trials' | 'high_latency_z' | 'none';
}

export function evaluateHintEscalation(params: {
  currentHintLevel: HintLevel;
  recentTrialScores: readonly number[];
  latencyMs: number;
  lambdaRef: number;
  sigmaRef: number;
  manualRequest?: boolean;
}): HintEscalationDecision {
  const {
    currentHintLevel,
    recentTrialScores,
    latencyMs,
    lambdaRef,
    sigmaRef,
    manualRequest = false,
  } = params;

  const escalateTo = (
    reason: HintEscalationDecision['reason']
  ): HintEscalationDecision => {
    const next = Math.min(3, currentHintLevel + 1) as HintLevel;
    return {
      shouldEscalate: next > currentHintLevel,
      nextLevel: next,
      reason: next > currentHintLevel ? reason : 'none',
    };
  };

  if (manualRequest) {
    return escalateTo('manual');
  }

  const lastTwo = recentTrialScores.slice(-2);
  if (
    lastTwo.length === 2 &&
    lastTwo.every((s) => s < DIFFICULTY_CONFIG.LOW_TRIAL_SCORE_THRESHOLD)
  ) {
    return escalateTo('consecutive_low_trials');
  }

  const safeSigma = Math.max(150, sigmaRef);
  const z = (latencyMs - lambdaRef) / safeSigma;
  if (z > DIFFICULTY_CONFIG.LATENCY_Z_ESCALATE_THRESHOLD) {
    return escalateTo('high_latency_z');
  }

  return {
    shouldEscalate: false,
    nextLevel: currentHintLevel,
    reason: 'none',
  };
}
