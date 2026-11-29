import { describe, expect, it } from 'vitest';
import { microAdjustTrialDelta, updateSessionDifficulty } from '../services/difficultyService.ts';

describe('Difficulty Update Clamps & Asymmetry', () => {
  it('eases faster than it hardens (alpha_minus > alpha_plus)', () => {
    const harden = updateSessionDifficulty({
      delta_k: 0.5,
      smoothed_CT_k: 0.9, // +0.10 above CT* 0.80 -> +0.03
      supportTriggeredTrialCount: 0,
      totalTrials: 5,
    });

    const ease = updateSessionDifficulty({
      delta_k: 0.5,
      smoothed_CT_k: 0.7, // -0.10 below CT* 0.80 -> -0.06
      supportTriggeredTrialCount: 0,
      totalTrials: 5,
    });

    expect(Math.abs(ease.delta_step)).toBeGreaterThan(Math.abs(harden.delta_step));
    expect(harden.delta_step).toBeCloseTo(0.03, 4);
    expect(ease.delta_step).toBeCloseTo(-0.06, 4);
  });

  it('clamps Delta_k to [-0.15, +0.15] and delta_next to [0, 1]', () => {
    const maxed = updateSessionDifficulty({
      delta_k: 0.95,
      smoothed_CT_k: 1.0,
      supportTriggeredTrialCount: 0,
      totalTrials: 5,
    });
    expect(maxed.delta_step).toBeLessThanOrEqual(0.15);
    expect(maxed.delta_next).toBe(1);

    const floored = updateSessionDifficulty({
      delta_k: 0.05,
      smoothed_CT_k: 0.1,
      supportTriggeredTrialCount: 4,
      totalTrials: 5,
    });
    expect(floored.delta_step).toBe(-0.15);
    expect(floored.distress_k).toBe(1);
    expect(floored.delta_next).toBe(0);
  });

  it('applies -0.05 distress penalty only when support fired in > 30% of trials', () => {
    const noDistress = updateSessionDifficulty({
      delta_k: 0.5,
      smoothed_CT_k: 0.8,
      supportTriggeredTrialCount: 1, // 20%
      totalTrials: 5,
    });
    expect(noDistress.distress_k).toBe(0);
    expect(noDistress.delta_next).toBe(0.5);

    const withDistress = updateSessionDifficulty({
      delta_k: 0.5,
      smoothed_CT_k: 0.8,
      supportTriggeredTrialCount: 2, // 40% > 30%
      totalTrials: 5,
    });
    expect(withDistress.distress_k).toBe(1);
    expect(withDistress.delta_next).toBeCloseTo(0.45, 4);
  });

  it('keeps the final trial easy in micro-adjustment', () => {
    const finalDelta = microAdjustTrialDelta({
      currentDelta: 0.85,
      recentTrialScores: [0.95, 0.92],
      distressTriggeredLast: false,
      isFinalTrial: true,
    });
    expect(finalDelta).toBeLessThanOrEqual(0.1);
  });
});
