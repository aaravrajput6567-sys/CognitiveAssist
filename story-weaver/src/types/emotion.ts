export type EmotionState = 'calm' | 'engaged' | 'anxious' | 'frustrated' | 'fatigued';

export interface EmotionEstimate {
  state: EmotionState;
  latencyZScore: number;
  elapsedMinutes: number;
  windowAccuracy: number;
  recommendedAction: 'none' | 'escalate_hint' | 'offer_easier_or_break' | 'offer_finish';
}
