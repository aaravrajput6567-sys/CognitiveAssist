import { describe, expect, it } from 'vitest';
import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import { EN_IN_SKELETONS } from '../config/skeletons/index.ts';
import { evaluateCriticGate } from '../engine/criticGate.ts';
import {
  applyPatientChoiceToStory,
  generateStoryTrial,
  inspectSkeletonForSafety,
} from '../engine/storyGenerator.ts';

describe('Story Skeleton Library & Generator', () => {
  it('provides at least 10 Indian-localized skeletons with >= 6 options per choice pool and zero blocklist hits', () => {
    expect(EN_IN_SKELETONS.length).toBeGreaterThanOrEqual(10);

    for (const skel of EN_IN_SKELETONS) {
      expect(inspectSkeletonForSafety(skel)).toEqual([]);
      for (const beat of skel.beats) {
        if (beat.choiceSlot) {
          expect(beat.choiceSlot.pool.length).toBeGreaterThanOrEqual(6);
        }
      }
    }
  });

  it('yields valid critic-passing beats across all deltas and seeds', () => {
    const deltas = [0, 0.2, 0.3, 0.5, 0.75, 1.0];
    const seeds = [101, 202, 303, 404, 505, 606, 707, 808, 909, 1010];

    for (const delta of deltas) {
      for (const seed of seeds) {
        const story = generateStoryTrial({ seed, delta, locale: 'en-IN' });
        expect(story.beats.length).toBeGreaterThanOrEqual(3);
        expect(story.beats.length).toBeLessThanOrEqual(7);

        for (const beat of story.beats) {
          const check = evaluateCriticGate({
            rawOutput: {
              sentences: beat.realisedSentences.map((s) => ({
                text: s.text,
                fact_ids: s.factIds,
              })),
            },
            beatFacts: beat.facts,
            maxWords: story.maxWordsPerBeat,
          });
          expect(check.accepted, `Skeleton ${story.skeletonId} beat ${beat.beatId} delta=${delta}: ${check.reasons.join(', ')}`).toBe(true);
        }
      }
    }
  });

  it('never generates a foil equal to any true story fact, and restricts skipped-option foils to delta >= 0.5', () => {
    for (const delta of [0.1, 0.3, 0.45, 0.5, 0.85]) {
      for (let seed = 10; seed < 25; seed++) {
        let story = generateStoryTrial({ seed, delta });
        for (const beat of story.beats) {
          if (beat.choiceSlot) {
            const picked = beat.choiceSlot.presentedOptions[beat.choiceSlot.presentedOptions.length - 1]!;
            story = applyPatientChoiceToStory(story, beat.beatId, picked);
          }
        }

        const expectedStmts = DIFFICULTY_CONFIG.getRecognitionStatementCount(delta);
        expect(story.statements.length).toBe(expectedStmts);

        const trueStmts = story.statements.filter((s) => !s.isFoil);
        const foilStmts = story.statements.filter((s) => s.isFoil);
        expect(foilStmts.length).toBe(expectedStmts / 2);

        const trueTexts = new Set(trueStmts.map((s) => s.text.toLowerCase()));
        for (const foil of foilStmts) {
          expect(trueTexts.has(foil.text.toLowerCase())).toBe(false);
          if (delta < 0.5) {
            expect(foil.isSkippedOptionFoil).toBe(false);
          }
        }
      }
    }
  });
});
