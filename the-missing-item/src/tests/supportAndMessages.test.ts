import { describe, expect, it } from 'vitest';
import { NPCS } from '../config/worldConfig.ts';
import { containsBannedWord, MESSAGE_SERVICE } from '../services/messageService.ts';
import { evaluateHintEscalation } from '../services/supportRules.ts';

describe('Hint Escalation & Banned-Word Safety', () => {
  it('escalates hints on manual request, consecutive low trials, and high latency z-score', () => {
    const manual = evaluateHintEscalation({
      currentHintLevel: 0,
      recentTrialScores: [0.9],
      latencyMs: 900,
      lambdaRef: 1000,
      sigmaRef: 250,
      manualRequest: true,
    });
    expect(manual.shouldEscalate).toBe(true);
    expect(manual.nextLevel).toBe(1);

    const lowTrials = evaluateHintEscalation({
      currentHintLevel: 1,
      recentTrialScores: [0.4, 0.5],
      latencyMs: 900,
      lambdaRef: 1000,
      sigmaRef: 250,
    });
    expect(lowTrials.shouldEscalate).toBe(true);
    expect(lowTrials.nextLevel).toBe(2);
    expect(lowTrials.reason).toBe('consecutive_low_trials');

    const highZ = evaluateHintEscalation({
      currentHintLevel: 2,
      recentTrialScores: [0.85, 0.9],
      latencyMs: 2500, // z = (2500 - 1000) / 250 = 6 > 2
      lambdaRef: 1000,
      sigmaRef: 250,
    });
    expect(highZ.shouldEscalate).toBe(true);
    expect(highZ.nextLevel).toBe(3);
    expect(highZ.reason).toBe('high_latency_z');
  });

  it('never emits any banned word in patient-facing messages', () => {
    const samples = [
      MESSAGE_SERVICE.getEncouragementAfterAnswer(true, 'Living Room Sofa', 'reading glasses'),
      MESSAGE_SERVICE.getEncouragementAfterAnswer(false, 'Living Room Sofa', 'reading glasses'),
      MESSAGE_SERVICE.getTaskAttributionNudge(),
      MESSAGE_SERVICE.getEmotionSupportMessage('anxious'),
      MESSAGE_SERVICE.getEmotionSupportMessage('frustrated'),
      MESSAGE_SERVICE.getEmotionSupportMessage('fatigued'),
      MESSAGE_SERVICE.getWrapUpMessage(),
      MESSAGE_SERVICE.getTieredHintMessage({
        level: 1,
        clues: [{ id: 'c1', type: 'EXCLUDE', npcId: NPCS[0]!.id, text: 'I checked the Kitchen.', excludedRoom: 'Kitchen' }],
        turns: [],
        npcs: NPCS,
      }),
    ];

    for (const msg of samples) {
      expect(containsBannedWord(msg)).toBe(false);
    }
    expect(containsBannedWord('That answer was wrong')).toBe(true);
    expect(containsBannedWord('You forgot the clue')).toBe(true);
  });
});
