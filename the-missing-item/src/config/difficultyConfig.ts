/**
 * Documented Adaptive Difficulty, Scoring & Safety Configuration
 * All research-prototype constants live in this single file.
 */

export const DIFFICULTY_CONFIG = {
  // --- Difficulty Parameter delta in [0, 1] ---
  MIN_DELTA: 0.0,
  MAX_DELTA: 1.0,
  INITIAL_DELTA: 0.3,
  EASY_FINAL_DELTA: 0.1, // Always end on an easy, successful mystery

  // --- Parametric Scaling Functions ---
  getNpcCount: (delta: number): number => {
    const d = Math.max(0, Math.min(1, delta));
    return 2 + Math.round(3 * d); // 2..5 NPCs
  },
  getSpotCount: (delta: number): number => {
    const d = Math.max(0, Math.min(1, delta));
    return 4 + Math.round(4 * d); // 4..8 hiding spots
  },
  getChatterCountPerNpc: (delta: number): number => {
    const d = Math.max(0, Math.min(1, delta));
    return Math.round(2 * d); // 0..2 irrelevant chatty sentences per NPC
  },
  getRetentionDelaySeconds: (delta: number): number => {
    const d = Math.max(0, Math.min(1, delta));
    return 10 + Math.round(80 * d); // 10..90 seconds (no visible timer)
  },
  getFoilCount: (delta: number): number => {
    const d = Math.max(0, Math.min(1, delta));
    return 1 + Math.round(3 * d); // 1..4 foils at recognition
  },
  isAdjacentClueEnabled: (delta: number): boolean => delta >= 0.6,

  // --- Scoring Weights & Penalties ---
  WEIGHT_FINAL_ANSWER_A: 0.4,
  WEIGHT_RECOGNITION_C: 0.3,
  WEIGHT_SOURCE_S: 0.3,
  GAMMA_LATENCY: 0.5, // phi(lambda) = exp(-gamma * max(0, (lambda - lambda_ref) / lambda_ref))
  KAPPA_INTRUSION: 0.10, // penalty per foil endorsed as heard
  ETA_HINT: 0.05, // max hint penalty at h_i = 3

  // --- Session Smoothing & Between-Session Difficulty Update ---
  RHO_SMOOTHING: 0.6, // CT~_k = rho * CT_k + (1 - rho) * CT~_{k-1}
  CT_STAR_TARGET: 0.80,
  ALPHA_PLUS: 0.30, // Harden cautiously when CT~ > CT*
  ALPHA_MINUS: 0.60, // Ease faster when CT~ < CT*
  DELTA_STEP_MIN: -0.15,
  DELTA_STEP_MAX: 0.15,
  DISTRESS_TRIAL_THRESHOLD: 0.30, // > 30% trials with support rules fired -> distress_k = 1
  DISTRESS_PENALTY: 0.05,

  // --- Inter-Trial Micro-Adjustment ---
  INTER_TRIAL_STEP_UP: 0.03,
  INTER_TRIAL_STEP_DOWN: 0.06,

  // --- Timing & Support Safety ---
  MIN_ENCODING_WAIT_MS: 4000, // Never advance faster than 4 seconds
  LATENCY_ZSCORE_HINT_TRIGGER: 2.0,
  CONSECUTIVE_LOW_TRIALS_TRIGGER: 2,
  LOW_TRIAL_SCORE_THRESHOLD: 0.55,
  FATIGUE_ELAPSED_SECONDS: 15 * 60, // ~15 minutes

  // --- Session Defaults ---
  DEFAULT_SESSION_TRIALS: 5, // 5-6 mysteries (~10-15 min)
  DEFAULT_CAREGIVER_PIN: '1234',
} as const;
