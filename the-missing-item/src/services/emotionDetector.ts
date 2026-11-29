import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import type { EmotionMetrics, EmotionState } from '../types/emotion.ts';

/**
 * Rule-based emotion estimate from windowed accuracy, latency z-score, and elapsed time.
 * Never diagnoses; purely guides gentle pacing and supportive encouragement.
 */
export function estimateEmotionState(params: {
  recentScores: readonly number[];
  lastLatencyMs: number;
  lambdaRef: number;
  sigmaRef: number;
  elapsedSeconds: number;
  consecutiveMissteps?: number;
}): EmotionMetrics {
  const {
    recentScores,
    lastLatencyMs,
    lambdaRef,
    sigmaRef,
    elapsedSeconds,
    consecutiveMissteps = 0,
  } = params;

  const windowSlice = recentScores.slice(-3);
  const windowAccuracy =
    windowSlice.length > 0
      ? windowSlice.reduce((sum, s) => sum + s, 0) / windowSlice.length
      : 0.85;

  const safeSigma = Math.max(150, sigmaRef || lambdaRef * 0.35);
  const latencyZScore = lambdaRef > 0 ? (lastLatencyMs - lambdaRef) / safeSigma : 0;

  let state: EmotionState = 'calm';

  if (elapsedSeconds >= DIFFICULTY_CONFIG.FATIGUE_ELAPSED_SECONDS) {
    state = 'fatigued';
  } else if (consecutiveMissteps >= 3 || (windowAccuracy < 0.45 && recentScores.length >= 2)) {
    state = 'frustrated';
  } else if (latencyZScore > 2.0 || consecutiveMissteps === 2) {
    state = 'anxious';
  } else if (windowAccuracy >= 0.75) {
    state = 'engaged';
  }

  return {
    state,
    windowAccuracy: Number(windowAccuracy.toFixed(3)),
    latencyZScore: Number(latencyZScore.toFixed(2)),
    elapsedSeconds,
  };
}
