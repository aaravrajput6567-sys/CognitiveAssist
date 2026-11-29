import type { EmotionState } from './emotion.ts';
import type { ClueType } from './puzzle.ts';

export interface CaregiverSettings {
  pin: string;
  nickname: string;
  locale: 'en' | 'hi';
  sessionLength: number; // 5..6 mysteries
  forgetfulNpc: boolean; // default OFF
  speechEnabled: boolean;
}

export interface CalibrationData {
  samples: number[];
  lambda_ref: number;
  sigma_ref: number;
  completedAt: number;
}

export interface ClueEvent {
  type: 'CLUE_EVENT';
  session_id: string;
  trial_id: number;
  npc_id: string;
  clue_id: string;
  clue_type: ClueType;
  timestamp: number;
}

export interface RecognitionEvent {
  type: 'RECOGNITION_EVENT';
  session_id: string;
  trial_id: number;
  statement_id: string;
  is_foil: boolean;
  response: 'heard' | 'not_heard';
  correct: boolean;
  latency_ms: number;
  timestamp: number;
}

export interface SourceEvent {
  type: 'SOURCE_EVENT';
  session_id: string;
  trial_id: number;
  clue_id: string;
  chosen_npc: string;
  correct: boolean;
  latency_ms: number;
  timestamp: number;
}

export interface TrialEvent {
  type: 'TRIAL_EVENT';
  session_id: string;
  trial_id: number;
  A: number;
  C: number;
  S: number;
  q: number;
  s_i: number;
  n_intrusions: number;
  intrusion_rate: number;
  latency_ms: number;
  hint_level: number;
  delta: number;
  emotion_state: EmotionState;
  timestamp: number;
}

export interface SessionSummary {
  session_id: string;
  timestamp: number;
  nickname: string;
  CT_k: number;
  smoothed_CT_k: number;
  mean_source_accuracy_S: number;
  mean_recognition_accuracy_C: number;
  mean_intrusion_rate: number;
  delta_k: number;
  delta_next: number;
  distress_k: 0 | 1;
  total_trials: number;
  duration_seconds: number;
}
