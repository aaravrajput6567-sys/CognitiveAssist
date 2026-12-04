import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import type { RecognitionEvent } from '../types/session.ts';
import type { FactType, RecognitionStatement } from '../types/story.ts';

export function clip01(val: number): number {
  return Math.min(1, Math.max(0, val));
}

export function calculateRecognitionAccuracyD(
  statements: readonly RecognitionStatement[],
  responses: Record<string, 'yes' | 'no'>
): {
  D: number;
  n_err_i: number;
  intrusionRate: number;
  patientOriginAccuracy: number | null;
  storytellerOriginAccuracy: number | null;
  accuracyByFactType: Partial<Record<FactType, number>>;
} {
  if (statements.length === 0) {
    return {
      D: 1,
      n_err_i: 0,
      intrusionRate: 0,
      patientOriginAccuracy: null,
      storytellerOriginAccuracy: null,
      accuracyByFactType: {},
    };
  }

  let correctCount = 0;
  let foilCount = 0;
  let n_err_i = 0;

  let patientTotal = 0;
  let patientCorrect = 0;
  let storytellerTotal = 0;
  let storytellerCorrect = 0;

  const byType: Record<string, { total: number; correct: number }> = {};

  for (const st of statements) {
    const resp = responses[st.id];
    const expected: 'yes' | 'no' = st.isFoil ? 'no' : 'yes';
    const isCorrect = resp === expected;

    if (isCorrect) correctCount++;

    if (st.isFoil) {
      foilCount++;
      if (resp === 'yes') {
        n_err_i++;
      }
    } else {
      // Log patient-origin vs storyteller-origin recall separately (generation effect probe)
      if (st.origin === 'patient') {
        patientTotal++;
        if (isCorrect) patientCorrect++;
      } else {
        storytellerTotal++;
        if (isCorrect) storytellerCorrect++;
      }
    }

    if (!byType[st.factType]) {
      byType[st.factType] = { total: 0, correct: 0 };
    }
    byType[st.factType]!.total++;
    if (isCorrect) byType[st.factType]!.correct++;
  }

  const accuracyByFactType: Partial<Record<FactType, number>> = {};
  for (const [k, v] of Object.entries(byType)) {
    accuracyByFactType[k as FactType] = Number((v.correct / v.total).toFixed(4));
  }

  return {
    D: correctCount / statements.length,
    n_err_i,
    intrusionRate: foilCount > 0 ? n_err_i / foilCount : 0,
    patientOriginAccuracy:
      patientTotal > 0 ? Number((patientCorrect / patientTotal).toFixed(4)) : null,
    storytellerOriginAccuracy:
      storytellerTotal > 0 ? Number((storytellerCorrect / storytellerTotal).toFixed(4)) : null,
    accuracyByFactType,
  };
}

/**
 * Longest Common Subsequence length between patient card order and correct order.
 */
export function computeLCSLength(
  patientOrder: readonly string[],
  correctOrder: readonly string[]
): number {
  const m = patientOrder.length;
  const n = correctOrder.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (patientOrder[i - 1] === correctOrder[j - 1]) {
        dp[i]![j] = dp[i - 1]![j - 1]! + 1;
      } else {
        dp[i]![j] = Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
      }
    }
  }
  return dp[m]![n]!;
}

/**
 * O = LCS(patientOrder, correctOrder) / number of events
 */
export function calculateOrderAccuracyO(
  patientOrder: readonly string[],
  correctOrder: readonly string[]
): number {
  if (correctOrder.length === 0) return 1;
  const lcs = computeLCSLength(patientOrder, correctOrder);
  return clip01(lcs / correctOrder.length);
}

/**
 * q_i = 0.7 * D + 0.3 * O if O exists, else D
 */
export function calculateCompositeQualityQ(D: number, O: number | null): number {
  if (O === null) return clip01(D);
  return clip01(DIFFICULTY_CONFIG.WEIGHT_D * D + DIFFICULTY_CONFIG.WEIGHT_O * O);
}

/**
 * phi(lambda) = exp(-gamma * max(0, (lambda - lambda_ref)/lambda_ref)), gamma = 0.5
 */
export function calculatePhi(lambdaMs: number, lambdaRefMs: number): number {
  const safeRef = Math.max(100, lambdaRefMs);
  const ratio = Math.max(0, (lambdaMs - safeRef) / safeRef);
  return Math.exp(-DIFFICULTY_CONFIG.GAMMA * ratio);
}

/**
 * s_i = clip_[0,1]( q_i * phi(lambda_i) - kappa * n_err_i - eta * h_i / 3 )
 */
export function calculateTrialScore(params: {
  q_i: number;
  phi_i: number;
  n_err_i: number;
  h_i: number;
}): number {
  const { q_i, phi_i, n_err_i, h_i } = params;
  const raw =
    q_i * phi_i -
    DIFFICULTY_CONFIG.KAPPA_INTRUSION * n_err_i -
    DIFFICULTY_CONFIG.ETA_HINT * (h_i / 3);
  return clip01(raw);
}

export function calculateMedian(values: readonly number[]): number {
  if (values.length === 0) return 1000;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid]!;
  return (sorted[mid - 1]! + sorted[mid]!) / 2;
}

export function calculateSessionCT(trialScores: readonly number[]): number {
  if (trialScores.length === 0) return 0;
  return trialScores.reduce((acc, s) => acc + s, 0) / trialScores.length;
}

/**
 * CT~_k = rho * CT_k + (1 - rho) * CT~_{k-1}  (first session CT~ = CT)
 */
export function calculateSmoothedCT(CT_k: number, prevSmoothedCT: number | null): number {
  if (prevSmoothedCT === null) return CT_k;
  const rho = DIFFICULTY_CONFIG.RHO;
  return rho * CT_k + (1 - rho) * prevSmoothedCT;
}

export function summarizeRecognitionEvents(events: readonly RecognitionEvent[]): {
  patientOriginAccuracy: number | null;
  storytellerOriginAccuracy: number | null;
} {
  const trueEvents = events.filter((e) => !e.is_foil);
  const p = trueEvents.filter((e) => e.origin === 'patient');
  const s = trueEvents.filter((e) => e.origin === 'storyteller');
  return {
    patientOriginAccuracy:
      p.length > 0 ? p.filter((e) => e.correct).length / p.length : null,
    storytellerOriginAccuracy:
      s.length > 0 ? s.filter((e) => e.correct).length / s.length : null,
  };
}
