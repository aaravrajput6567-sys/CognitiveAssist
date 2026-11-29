import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import type { Clue, RecognitionStatement } from '../types/puzzle.ts';

export function clip01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/**
 * A = 1 if final answer spot equals target spot, else 0.
 */
export function calculateFinalAnswerA(chosenSpotId: string, targetSpotId: string): 0 | 1 {
  return chosenSpotId === targetSpotId ? 1 : 0;
}

/**
 * C = fraction of statements classified correctly (true clues heard + foils rejected).
 * n_err_i = number of intrusions = foil statements endorsed as 'heard'.
 */
export function calculateRecognitionMetrics(
  statements: readonly RecognitionStatement[],
  responses: Record<string, 'heard' | 'not_heard'>
): { C: number; n_err_i: number; intrusionRate: number } {
  if (statements.length === 0) {
    return { C: 1, n_err_i: 0, intrusionRate: 0 };
  }

  let correctCount = 0;
  let foilCount = 0;
  let intrusions = 0;

  for (const stmt of statements) {
    const resp = responses[stmt.id];
    const expected = stmt.isFoil ? 'not_heard' : 'heard';
    if (resp === expected) {
      correctCount++;
    }
    if (stmt.isFoil) {
      foilCount++;
      if (resp === 'heard') {
        intrusions++;
      }
    }
  }

  return {
    C: correctCount / statements.length,
    n_err_i: intrusions,
    intrusionRate: foilCount > 0 ? intrusions / foilCount : 0,
  };
}

/**
 * S = fraction of true clues attributed to the correct NPC.
 */
export function calculateSourceAccuracyS(
  clues: readonly Clue[],
  chosenNpcByClueId: Record<string, string>
): number {
  if (clues.length === 0) return 1;

  let correct = 0;
  for (const clue of clues) {
    if (chosenNpcByClueId[clue.id] === clue.npcId) {
      correct++;
    }
  }
  return correct / clues.length;
}

/**
 * q_i = 0.4 * A + 0.3 * C + 0.3 * S
 */
export function calculateCompositeQualityQ(A: number, C: number, S: number): number {
  const q =
    DIFFICULTY_CONFIG.WEIGHT_FINAL_ANSWER_A * A +
    DIFFICULTY_CONFIG.WEIGHT_RECOGNITION_C * C +
    DIFFICULTY_CONFIG.WEIGHT_SOURCE_S * S;
  return clip01(q);
}

/**
 * phi(lambda) = exp(-gamma * max(0, (lambda - lambda_ref) / lambda_ref)), gamma = 0.5
 */
export function calculatePhi(lambdaMs: number, lambdaRefMs: number): number {
  if (lambdaRefMs <= 0) return 1;
  const normalizedExcess = Math.max(0, (lambdaMs - lambdaRefMs) / lambdaRefMs);
  return Math.exp(-DIFFICULTY_CONFIG.GAMMA_LATENCY * normalizedExcess);
}

/**
 * s_i = clip_[0,1]( q_i * phi(lambda_i) - kappa * n_err_i - eta * h_i / 3 )
 */
export function calculateTrialScore(
  q_i: number,
  phi: number,
  n_err_i: number,
  h_i: number
): number {
  const raw =
    q_i * phi -
    DIFFICULTY_CONFIG.KAPPA_INTRUSION * n_err_i -
    (DIFFICULTY_CONFIG.ETA_HINT * h_i) / 3;
  return clip01(raw);
}

/**
 * CT_k = mean of s_i across session trials
 */
export function calculateSessionCT(trialScores: readonly number[]): number {
  if (trialScores.length === 0) return 0;
  const sum = trialScores.reduce((acc, s) => acc + s, 0);
  return sum / trialScores.length;
}

/**
 * Smoothed CT~_k = rho * CT_k + (1 - rho) * CT~_{k-1} (first session: CT~ = CT)
 */
export function calculateSmoothedCT(CT_k: number, prevSmoothedCT: number | null): number {
  if (prevSmoothedCT === null || Number.isNaN(prevSmoothedCT)) {
    return CT_k;
  }
  const rho = DIFFICULTY_CONFIG.RHO_SMOOTHING;
  return rho * CT_k + (1 - rho) * prevSmoothedCT;
}
