export type EmotionState = 'calm' | 'engaged' | 'anxious' | 'frustrated' | 'fatigued';

export interface EmotionMetrics {
  state: EmotionState;
  windowAccuracy: number;
  latencyZScore: number;
  elapsedSeconds: number;
}
