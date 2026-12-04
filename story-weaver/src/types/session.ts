import type { EmotionState } from './emotion.ts';
import type { FactOrigin, FactType } from './story.ts';

export type HintLevel = 0 | 1 | 2 | 3;

export interface CaregiverSettings {
  pin: string;
  nickname: string;
  locale: string;
  fontScale: 'standard' | 'large' | 'xl';
  sessionLength: number;
  llmMode: boolean;
  sourceQuestions: boolean;
  nextSessionRecall: boolean;
  speechEnabled: boolean;
}

export interface CalibrationData {
  samples: number[];
  lambda_ref: number;
  sigma_ref: number;
  completedAt: number;
}

export interface ChoiceEvent {
  type: 'CHOICE_EVENT';
  session_id: string;
  trial_id: number;
  beat_id: string;
  slot: string;
  chosen_fact_id: string;
  options_shown: string[];
  latency_ms: number;
  timestamp: number;
}

export interface RealisationEvent {
  type: 'REALISATION_EVENT';
  session_id: string;
  trial_id: number;
  beat_id: string;
  mode: 'template' | 'llm';
  rejected_reasons: string[];
  retries: number;
  timestamp: number;
}

export interface RecognitionEvent {
  type: 'RECOGNITION_EVENT';
  session_id: string;
  trial_id: number;
  fact_id_or_foil_id: string;
  fact_type: FactType;
  origin: FactOrigin;
  is_foil: boolean;
  response: 'yes' | 'no';
  correct: boolean;
  latency_ms: number;
  timestamp: number;
}

export interface OrderEvent {
  type: 'ORDER_EVENT';
  session_id: string;
  trial_id: number;
  patient_order: string[];
  correct_order: string[];
  order_accuracy_O: number;
  latency_ms: number;
  timestamp: number;
}

export interface TrialEvent {
  type: 'TRIAL_EVENT';
  session_id: string;
  trial_id: number;
  skeleton_id: string;
  D: number;
  O: number | null;
  q: number;
  s_i: number;
  n_intrusions: number;
  patient_origin_accuracy: number | null;
  storyteller_origin_accuracy: number | null;
  accuracy_by_fact_type: Partial<Record<FactType, number>>;
  realisation_mode: 'template' | 'llm';
  latency_ms: number;
  hint_level: HintLevel;
  delta: number;
  emotion_state: EmotionState;
  timestamp: number;
}

export type LoggedStoryEvent =
  | ChoiceEvent
  | RealisationEvent
  | RecognitionEvent
  | OrderEvent
  | TrialEvent;

export interface SessionSummary {
  session_id: string;
  timestamp: number;
  nickname: string;
  CT_k: number;
  smoothed_CT_k: number;
  mean_recognition_D: number;
  mean_order_O: number | null;
  patient_origin_accuracy: number | null;
  storyteller_origin_accuracy: number | null;
  mean_intrusion_rate: number;
  delta_k: number;
  delta_next: number;
  distress_k: 0 | 1;
  total_trials: number;
  duration_seconds: number;
  llm_used_trials: number;
}

export interface StoredRecallPrompt {
  id: string;
  storyTitle: string;
  text: string;
  isFoil: boolean;
  factType: FactType;
  sceneKey: string;
}
