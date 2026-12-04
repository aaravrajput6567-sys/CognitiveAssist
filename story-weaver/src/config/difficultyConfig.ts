/**
 * Central documented difficulty, scoring, and support configuration for Story Weaver.
 * All mathematical parameters live here so experiments and simulations remain reproducible.
 */
export const DIFFICULTY_CONFIG = {
  /** Target Composite Trial score for adaptive equilibrium */
  CT_TARGET: 0.8,
  /** Smoothing factor for session score: CT~_k = RHO*CT_k + (1-RHO)*CT~_{k-1} */
  RHO: 0.6,
  /** Asymmetric learning rates (ease faster than harden) */
  ALPHA_PLUS: 0.3,
  ALPHA_MINUS: 0.6,
  /** Per-session difficulty step clamp */
  DELTA_STEP_MIN: -0.15,
  DELTA_STEP_MAX: 0.15,
  /** Distress penalty applied to delta_{k+1} when support triggers in >30% of trials */
  DISTRESS_PENALTY: 0.05,
  DISTRESS_TRIAL_FRACTION_THRESHOLD: 0.3,

  /** Latency decay coefficient in phi(lambda) = exp(-GAMMA * max(0, (lambda - lambda_ref)/lambda_ref)) */
  GAMMA: 0.5,
  /** Intrusion penalty weight per foil falsely endorsed */
  KAPPA_INTRUSION: 0.1,
  /** Highest hint tier penalty weight (scaled by h_i / 3) */
  ETA_HINT: 0.05,

  /** Quality weights when Order task runs: q_i = WEIGHT_D * D + WEIGHT_O * O */
  WEIGHT_D: 0.7,
  WEIGHT_O: 0.3,

  /** Session structure */
  DEFAULT_SESSION_LENGTH: 4,
  MIN_SESSION_LENGTH: 3,
  MAX_SESSION_LENGTH: 6,
  INITIAL_DELTA: 0.3,
  MIN_ENCODING_WAIT_MS: 4000,
  LLM_TIMEOUT_MS: 4000,
  LLM_MAX_RETRIES: 2,

  /** Emotion & Support rules */
  LOW_TRIAL_SCORE_THRESHOLD: 0.55,
  LATENCY_Z_ESCALATE_THRESHOLD: 2.0,
  FATIGUE_ELAPSED_MINUTES: 15,

  /** Beats B = 3 + round(4 * delta) -> 3..7 */
  getBeatsCount(delta: number): number {
    const d = Math.min(1, Math.max(0, delta));
    return 3 + Math.round(4 * d);
  },

  /** Distinct named characters = 1 + round(2 * delta) -> 1..3 */
  getCharacterBudget(delta: number): number {
    const d = Math.min(1, Math.max(0, delta));
    return 1 + Math.round(2 * d);
  },

  /** Max words per beat <= 25 + round(15 * delta) -> 25..40 */
  getMaxWordsPerBeat(delta: number): number {
    const d = Math.min(1, Math.max(0, delta));
    return 25 + Math.round(15 * d);
  },

  /** Hidden retention breather delay = 10 + round(80 * delta) seconds */
  getRetentionDelaySeconds(delta: number): number {
    const d = Math.min(1, Math.max(0, delta));
    return 10 + Math.round(80 * d);
  },

  /** Recognition statements = 4 + round(6 * delta) -> 4..10; enforced even so half are foils */
  getRecognitionStatementCount(delta: number): number {
    const d = Math.min(1, Math.max(0, delta));
    const raw = 4 + Math.round(6 * d);
    return raw % 2 === 0 ? raw : raw + 1;
  },

  /** Order task enabled when delta >= 0.3 */
  isOrderTaskEnabled(delta: number): boolean {
    return delta >= 0.3;
  },

  /** Foils may use skipped patient-visible options only when delta >= 0.5 */
  canUseSkippedOptionFoils(delta: number): boolean {
    return delta >= 0.5;
  },
} as const;
