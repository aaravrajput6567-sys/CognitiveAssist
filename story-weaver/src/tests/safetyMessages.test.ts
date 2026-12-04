import { describe, expect, it } from 'vitest';
import { estimateEmotionState } from '../services/emotionDetector.ts';
import { MESSAGE_SERVICE } from '../services/messageService.ts';
import { evaluateHintEscalation } from '../services/supportRules.ts';

describe('Support Rules, Emotion Detector & Banned-Word Module', () => {
  it('never contains banned words in any template UI message', () => {
    const msgs = MESSAGE_SERVICE.getAllTemplateMessages();
    expect(msgs.length).toBeGreaterThan(5);

    for (const msg of msgs) {
      const lower = msg.toLowerCase();
      for (const banned of MESSAGE_SERVICE.BANNED_WORDS) {
        expect(new RegExp(`\\b${banned}\\b`, 'i').test(lower)).toBe(false);
      }
    }
  });

  it('escalates hints on consecutive low trials, latency z > 2, and manual requests', () => {
    const lowTrials = evaluateHintEscalation({
      currentHintLevel: 0,
      recentTrialScores: [0.4, 0.45],
      latencyMs: 1000,
      lambdaRef: 1000,
      sigmaRef: 200,
    });
    expect(lowTrials.shouldEscalate).toBe(true);
    expect(lowTrials.nextLevel).toBe(1);
    expect(lowTrials.reason).toBe('consecutive_low_trials');

    const highZ = evaluateHintEscalation({
      currentHintLevel: 1,
      recentTrialScores: [0.85],
      latencyMs: 2200,
      lambdaRef: 1000,
      sigmaRef: 300,
    });
    expect(highZ.shouldEscalate).toBe(true);
    expect(highZ.nextLevel).toBe(2);
    expect(highZ.reason).toBe('high_latency_z');

    const manual = evaluateHintEscalation({
      currentHintLevel: 2,
      recentTrialScores: [0.9],
      latencyMs: 900,
      lambdaRef: 1000,
      sigmaRef: 200,
      manualRequest: true,
    });
    expect(manual.shouldEscalate).toBe(true);
    expect(manual.nextLevel).toBe(3);
  });

  it('detects fatigued at 15+ minutes and frustrated on consecutive low scores', () => {
    const now = Date.now();
    const fatigued = estimateEmotionState({
      recentTrialScores: [0.85],
      latestLatencyMs: 1100,
      lambdaRef: 1000,
      sigmaRef: 250,
      sessionStartTime: now - 16 * 60000,
      now,
    });
    expect(fatigued.state).toBe('fatigued');
    expect(fatigued.recommendedAction).toBe('offer_finish');

    const frustrated = estimateEmotionState({
      recentTrialScores: [0.4, 0.42],
      latestLatencyMs: 1200,
      lambdaRef: 1000,
      sigmaRef: 250,
      sessionStartTime: now - 4 * 60000,
      now,
    });
    expect(frustrated.state).toBe('frustrated');
    expect(frustrated.recommendedAction).toBe('offer_easier_or_break');
  });
});
