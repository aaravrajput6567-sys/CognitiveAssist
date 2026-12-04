import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import type { EmotionEstimate, EmotionState } from '../types/emotion.ts';

export function estimateEmotionState(params: {
  recentTrialScores: readonly number[];
  latestLatencyMs: number;
  lambdaRef: number;
  sigmaRef: number;
  sessionStartTime: number;
  now?: number;
}): EmotionEstimate {
  const {
    recentTrialScores,
    latestLatencyMs,
    lambdaRef,
    sigmaRef,
    sessionStartTime,
    now = Date.now(),
  } = params;

  const safeSigma = Math.max(150, sigmaRef);
  const latencyZScore = (latestLatencyMs - lambdaRef) / safeSigma;
  const elapsedMinutes = Math.max(0, (now - sessionStartTime) / 60000);

  const windowScores = recentTrialScores.slice(-2);
  const windowAccuracy =
    windowScores.length > 0
      ? windowScores.reduce((a, b) => a + b, 0) / windowScores.length
      : 0.85;

  let state: EmotionState = 'calm';
  let recommendedAction: EmotionEstimate['recommendedAction'] = 'none';

  if (elapsedMinutes >= DIFFICULTY_CONFIG.FATIGUE_ELAPSED_MINUTES) {
    state = 'fatigued';
    recommendedAction = 'offer_finish';
  } else if (
    windowScores.length >= 2 &&
    windowScores.every((s) => s < DIFFICULTY_CONFIG.LOW_TRIAL_SCORE_THRESHOLD)
  ) {
    state = 'frustrated';
    recommendedAction = 'offer_easier_or_break';
  } else if (latencyZScore > DIFFICULTY_CONFIG.LATENCY_Z_ESCALATE_THRESHOLD) {
    state = 'anxious';
    recommendedAction = 'escalate_hint';
  } else if (windowAccuracy >= 0.78) {
    state = 'engaged';
  }

  return {
    state,
    latencyZScore: Number(latencyZScore.toFixed(2)),
    elapsedMinutes: Number(elapsedMinutes.toFixed(2)),
    windowAccuracy: Number(windowAccuracy.toFixed(2)),
    recommendedAction,
  };
}
