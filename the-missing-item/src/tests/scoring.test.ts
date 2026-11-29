import { describe, expect, it } from 'vitest';
import {
  calculateCompositeQualityQ,
  calculateFinalAnswerA,
  calculatePhi,
  calculateRecognitionMetrics,
  calculateSessionCT,
  calculateSmoothedCT,
  calculateSourceAccuracyS,
  calculateTrialScore,
} from '../engine/scoring.ts';
import type { Clue, RecognitionStatement } from '../types/puzzle.ts';

describe('Scoring Metrics & Formulas', () => {
  it('computes A, C, S, q_i and counts intrusions accurately', () => {
    expect(calculateFinalAnswerA('sofa', 'sofa')).toBe(1);
    expect(calculateFinalAnswerA('kitchen_table', 'sofa')).toBe(0);

    const statements: RecognitionStatement[] = [
      { id: 's1', text: 'Clue 1', isFoil: false, clueId: 'c1', npcId: 'n1' },
      { id: 's2', text: 'Clue 2', isFoil: false, clueId: 'c2', npcId: 'n2' },
      { id: 'f1', text: 'Foil 1', isFoil: true },
      { id: 'f2', text: 'Foil 2', isFoil: true },
    ];

    const recog = calculateRecognitionMetrics(statements, {
      s1: 'heard',
      s2: 'heard',
      f1: 'heard', // intrusion!
      f2: 'not_heard',
    });
    expect(recog.C).toBeCloseTo(0.75, 4);
    expect(recog.n_err_i).toBe(1);
    expect(recog.intrusionRate).toBeCloseTo(0.5, 4);

    const clues: Clue[] = [
      { id: 'c1', type: 'EXCLUDE', npcId: 'n1', text: 'Clue 1' },
      { id: 'c2', type: 'PROPERTY', npcId: 'n2', text: 'Clue 2' },
    ];
    const S = calculateSourceAccuracyS(clues, { c1: 'n1', c2: 'n1' });
    expect(S).toBeCloseTo(0.5, 4);

    const q = calculateCompositeQualityQ(1, recog.C, S);
    expect(q).toBeCloseTo(0.4 * 1 + 0.3 * 0.75 + 0.3 * 0.5, 4);
  });

  it('computes latency factor phi and clips s_i to [0, 1]', () => {
    expect(calculatePhi(900, 1000)).toBe(1);
    expect(calculatePhi(2000, 1000)).toBeCloseTo(Math.exp(-0.5), 5);

    expect(calculateTrialScore(1, 1, 0, 0)).toBe(1);
    expect(calculateTrialScore(0.8, 1, 1, 3)).toBeCloseTo(0.8 - 0.1 - 0.05, 5);
    expect(calculateTrialScore(0.1, 0.5, 5, 3)).toBe(0);
  });

  it('computes session CT_k and exponentially smoothed CT~_k', () => {
    const ct = calculateSessionCT([0.8, 0.9, 0.7]);
    expect(ct).toBeCloseTo(0.8, 5);

    expect(calculateSmoothedCT(0.8, null)).toBe(0.8);
    expect(calculateSmoothedCT(0.9, 0.7)).toBeCloseTo(0.6 * 0.9 + 0.4 * 0.7, 5);
  });
});
