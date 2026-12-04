import { describe, expect, it } from 'vitest';
import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import { updateSessionDifficulty } from '../engine/difficultyService.ts';
import {
  calculateCompositeQualityQ,
  calculateOrderAccuracyO,
  calculatePhi,
  calculateRecognitionAccuracyD,
  calculateSessionCT,
  calculateSmoothedCT,
  calculateTrialScore,
} from '../engine/scoring.ts';
import type { RecognitionStatement } from '../types/story.ts';

describe('Story Weaver Scoring & Asymmetric Difficulty Updates', () => {
  it('computes D, intrusions, and patient vs storyteller origin breakdown accurately', () => {
    const stmts: RecognitionStatement[] = [
      {
        id: 't1',
        factId: 'f1',
        factType: 'object',
        origin: 'patient',
        isFoil: false,
        isSkippedOptionFoil: false,
        text: 'Statement 1',
        sceneKey: 'bakery',
        beatId: 'b1',
      },
      {
        id: 't2',
        factId: 'f2',
        factType: 'place',
        origin: 'storyteller',
        isFoil: false,
        isSkippedOptionFoil: false,
        text: 'Statement 2',
        sceneKey: 'bakery',
        beatId: 'b1',
      },
      {
        id: 'foil1',
        factId: 'foil1',
        factType: 'object',
        origin: 'storyteller',
        isFoil: true,
        isSkippedOptionFoil: false,
        text: 'Foil 1',
        sceneKey: 'bakery',
        beatId: 'b2',
      },
      {
        id: 'foil2',
        factId: 'foil2',
        factType: 'object',
        origin: 'storyteller',
        isFoil: true,
        isSkippedOptionFoil: false,
        text: 'Foil 2',
        sceneKey: 'bakery',
        beatId: 'b2',
      },
    ];

    const res = calculateRecognitionAccuracyD(stmts, {
      t1: 'yes', // patient correct
      t2: 'no', // storyteller missed
      foil1: 'no', // foil rejected
      foil2: 'yes', // intrusion!
    });

    expect(res.D).toBe(0.5);
    expect(res.n_err_i).toBe(1);
    expect(res.intrusionRate).toBe(0.5);
    expect(res.patientOriginAccuracy).toBe(1);
    expect(res.storytellerOriginAccuracy).toBe(0);
  });

  it('computes LCS order accuracy O, composite quality q, phi, and CT-Score cleanly', () => {
    expect(calculateOrderAccuracyO(['b1', 'b2', 'b3', 'b4'], ['b1', 'b2', 'b3', 'b4'])).toBe(1);
    expect(calculateOrderAccuracyO(['b2', 'b1', 'b3', 'b4'], ['b1', 'b2', 'b3', 'b4'])).toBe(0.75);

    expect(calculateCompositeQualityQ(0.8, null)).toBe(0.8);
    expect(calculateCompositeQualityQ(0.8, 0.5)).toBeCloseTo(0.7 * 0.8 + 0.3 * 0.5, 5);

    expect(calculatePhi(1000, 1000)).toBe(1);
    expect(calculatePhi(2000, 1000)).toBeCloseTo(Math.exp(-0.5), 5);

    const s = calculateTrialScore({ q_i: 0.9, phi_i: 1, n_err_i: 1, h_i: 3 });
    expect(s).toBeCloseTo(0.9 - DIFFICULTY_CONFIG.KAPPA_INTRUSION - DIFFICULTY_CONFIG.ETA_HINT, 5);

    const ct = calculateSessionCT([0.8, 0.9]);
    expect(ct).toBeCloseTo(0.85, 5);
    expect(calculateSmoothedCT(0.85, null)).toBeCloseTo(0.85, 5);
    expect(calculateSmoothedCT(0.9, 0.7)).toBeCloseTo(0.6 * 0.9 + 0.4 * 0.7, 5);
  });

  it('enforces asymmetric difficulty update rates, clamps, and distress penalty', () => {
    const harden = updateSessionDifficulty({
      delta_k: 0.3,
      smoothed_CT_k: 0.95,
      supportTriggeredTrialCount: 0,
      totalTrials: 4,
    });
    // diff = +0.15, alpha+ = 0.3 -> Delta = +0.045
    expect(harden.Delta_k).toBeCloseTo(0.045, 4);
    expect(harden.delta_next).toBeCloseTo(0.345, 4);

    const ease = updateSessionDifficulty({
      delta_k: 0.5,
      smoothed_CT_k: 0.65,
      supportTriggeredTrialCount: 2,
      totalTrials: 4,
    });
    // diff = -0.15, alpha- = 0.6 -> Delta = -0.09; distress_k=1 -> -0.05
    expect(ease.distress_k).toBe(1);
    expect(ease.Delta_k).toBeCloseTo(-0.09, 4);
    expect(ease.delta_next).toBeCloseTo(0.36, 4);

    const clamped = updateSessionDifficulty({
      delta_k: 0.05,
      smoothed_CT_k: 0.1,
      supportTriggeredTrialCount: 4,
      totalTrials: 4,
    });
    expect(clamped.Delta_k).toBe(-0.15);
    expect(clamped.delta_next).toBe(0);
  });
});
