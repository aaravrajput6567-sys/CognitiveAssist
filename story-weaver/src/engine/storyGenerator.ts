import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import { findBlockedTerms } from './criticGate.ts';
import { getSkeletonsForLocale } from '../config/skeletons/index.ts';
import { createPRNG } from './prng.ts';
import type {
  ChoiceOption,
  FactType,
  InstantiatedBeat,
  InstantiatedStory,
  RecognitionStatement,
  StoryBeatTemplate,
  StoryFact,
  StorySkeleton,
} from '../types/story.ts';

function renderTemplateText(
  template: string,
  factsById: Map<string, StoryFact>,
  chosenOption?: ChoiceOption
): string {
  return template.replace(/\{\{([^}]+)\}\}/g, (_match, rawKey: string) => {
    const key = rawKey.trim();
    if (key === 'choice') {
      return chosenOption?.canonicalValue ?? '';
    }
    return factsById.get(key)?.canonicalValue ?? '';
  });
}

/**
 * Generates statements for recognition checks from a canonical fact.
 */
function buildFactStatementText(
  fact: StoryFact,
  protagonistName: string
): string {
  switch (fact.type) {
    case 'character':
      return `${fact.canonicalValue}${fact.role ? ` (${fact.role})` : ''} was in this story.`;
    case 'place':
      return `Part of the story took place at the ${fact.canonicalValue}.`;
    case 'object':
      return `${protagonistName}'s story included ${fact.canonicalValue}.`;
    case 'action':
      return `In the story, ${protagonistName} ${fact.canonicalValue}.`;
    case 'weather_time':
      return `The story took place during a ${fact.canonicalValue}.`;
    case 'feeling':
      return `${protagonistName} felt ${fact.canonicalValue} at the end.`;
    case 'outcome':
      return `Near the end, ${protagonistName} ${fact.canonicalValue}.`;
  }
}

/**
 * Computes template sentences for a beat once any patient choice has been applied.
 */
export function instantiateBeatTemplateProse(beat: InstantiatedBeat): InstantiatedBeat {
  const factMap = new Map<string, StoryFact>();
  for (const f of beat.facts) {
    factMap.set(f.id, f);
  }

  const chosen = beat.choiceSlot?.chosenOption;
  const realisedSentences = beat.templateSentences.map((t) => ({
    text: renderTemplateText(t.template, factMap, chosen),
    factIds: t.factIds.map((id) =>
      id === '{{choice}}' && beat.choiceSlot ? `${beat.beatId}_${beat.choiceSlot.slotId}` : id
    ),
  }));

  const eventSummaryLabel =
    realisedSentences[0]?.text ?? `${beat.sceneKey} moment`;

  return {
    ...beat,
    realisedSentences,
    eventSummaryLabel,
  };
}

/**
 * Applies a patient choice to a beat cleanly and updates its facts & prose.
 */
export function applyPatientChoiceToStory(
  story: InstantiatedStory,
  beatId: string,
  chosenOption: ChoiceOption
): InstantiatedStory {
  const skeleton = getSkeletonsForLocale(story.locale).find((s) => s.id === story.skeletonId);
  const protagonistName = skeleton?.protagonist.name ?? 'Our friend';

  const updatedBeats = story.beats.map((beat) => {
    if (beat.beatId !== beatId || !beat.choiceSlot) return beat;

    const choiceFactId = `${beat.beatId}_${beat.choiceSlot.slotId}`;
    const choiceFact: StoryFact = {
      id: choiceFactId,
      type: beat.choiceSlot.type,
      canonicalValue: chosenOption.canonicalValue,
      origin: 'patient',
    };

    const nextBeat: InstantiatedBeat = {
      ...beat,
      facts: [...beat.fixedFacts, choiceFact],
      choiceSlot: {
        ...beat.choiceSlot,
        chosenOption,
      },
      realisationMode: 'template',
    };

    return instantiateBeatTemplateProse(nextBeat);
  });

  return rebuildDerivedStoryStatements(
    {
      ...story,
      beats: updatedBeats,
    },
    protagonistName
  );
}

/**
 * Builds RecognitionStatement[] (half true facts, half delta-gated foils) and event order cards.
 */
export function rebuildDerivedStoryStatements(
  story: InstantiatedStory,
  protagonistName: string
): InstantiatedStory {
  const rng = createPRNG(story.seed + 4242);
  const allFacts = story.beats.flatMap((b) => b.facts);
  const trueValueSet = new Set(allFacts.map((f) => f.canonicalValue.toLowerCase()));

  const totalStatements = DIFFICULTY_CONFIG.getRecognitionStatementCount(story.delta);
  const targetTrueCount = Math.floor(totalStatements / 2);
  const targetFoilCount = totalStatements - targetTrueCount;
  const allowSkippedOptionFoils = DIFFICULTY_CONFIG.canUseSkippedOptionFoils(story.delta);

  // Pair each fact with its originating beat & scene for illustration
  const factWithBeat: Array<{ fact: StoryFact; beat: InstantiatedBeat }> = [];
  for (const beat of story.beats) {
    for (const fact of beat.facts) {
      factWithBeat.push({ fact, beat });
    }
  }

  // Prioritize patient-chosen facts + core narrative facts for probing the generation effect
  const patientEntries = factWithBeat.filter((e) => e.fact.origin === 'patient');
  const storytellerEntries = rng.shuffle(
    factWithBeat.filter((e) => e.fact.origin === 'storyteller')
  );
  const chosenTrueEntries = [...patientEntries, ...storytellerEntries].slice(0, targetTrueCount);

  const trueStatements: RecognitionStatement[] = chosenTrueEntries.map(({ fact, beat }) => ({
    id: `stmt_true_${fact.id}`,
    factId: fact.id,
    factType: fact.type,
    origin: fact.origin,
    isFoil: false,
    isSkippedOptionFoil: false,
    text: buildFactStatementText(fact, protagonistName),
    sceneKey: beat.sceneKey,
    beatId: beat.beatId,
  }));

  // Build foil candidates from unused options in the same choice pools
  interface FoilCandidate {
    id: string;
    type: FactType;
    canonicalValue: string;
    isSkippedOption: boolean;
    beat: InstantiatedBeat;
  }

  const skippedCandidates: FoilCandidate[] = [];
  const unseenCandidates: FoilCandidate[] = [];

  for (const beat of story.beats) {
    if (!beat.choiceSlot) continue;
    const shownIds = new Set(beat.choiceSlot.presentedOptions.map((o) => o.id));
    const chosenId = beat.choiceSlot.chosenOption?.id;

    for (const opt of beat.choiceSlot.pool) {
      if (opt.id === chosenId) continue;
      if (trueValueSet.has(opt.canonicalValue.toLowerCase())) continue;

      const candidate: FoilCandidate = {
        id: `foil_${beat.beatId}_${opt.id}`,
        type: beat.choiceSlot.type,
        canonicalValue: opt.canonicalValue,
        isSkippedOption: shownIds.has(opt.id),
        beat,
      };
      if (shownIds.has(opt.id)) {
        skippedCandidates.push(candidate);
      } else {
        unseenCandidates.push(candidate);
      }
    }
  }

  // Fallback unused options from other skeletons' same-slot pools if a low-beat story needs more foils
  if (unseenCandidates.length < targetFoilCount) {
    const otherSkeletons = getSkeletonsForLocale(story.locale).filter(
      (s) => s.id !== story.skeletonId
    );
    const fallbackBeat = story.beats[0]!;
    for (const skel of otherSkeletons) {
      for (const b of skel.beats) {
        if (!b.choiceSlot) continue;
        for (const opt of b.choiceSlot.pool) {
          if (trueValueSet.has(opt.canonicalValue.toLowerCase())) continue;
          unseenCandidates.push({
            id: `foil_ext_${skel.id}_${opt.id}`,
            type: b.choiceSlot.type,
            canonicalValue: opt.canonicalValue,
            isSkippedOption: false,
            beat: fallbackBeat,
          });
        }
      }
    }
  }

  const selectedFoils: FoilCandidate[] = [];
  const shuffledSkipped = rng.shuffle(skippedCandidates);
  const shuffledUnseen = rng.shuffle(unseenCandidates);

  if (allowSkippedOptionFoils) {
    // Mix skipped patient-seen options + unseen pool items at delta >= 0.5
    for (const c of [...shuffledSkipped, ...shuffledUnseen]) {
      if (selectedFoils.length >= targetFoilCount) break;
      if (!selectedFoils.some((x) => x.canonicalValue.toLowerCase() === c.canonicalValue.toLowerCase())) {
        selectedFoils.push(c);
      }
    }
  } else {
    // Strictly never use skipped options the patient saw below delta 0.5
    for (const c of shuffledUnseen) {
      if (selectedFoils.length >= targetFoilCount) break;
      if (!selectedFoils.some((x) => x.canonicalValue.toLowerCase() === c.canonicalValue.toLowerCase())) {
        selectedFoils.push(c);
      }
    }
  }

  const foilStatements: RecognitionStatement[] = selectedFoils.map((c) => {
    const fakeFact: StoryFact = {
      id: c.id,
      type: c.type,
      canonicalValue: c.canonicalValue,
      origin: 'storyteller',
    };
    return {
      id: c.id,
      factId: c.id,
      factType: c.type,
      origin: 'storyteller',
      isFoil: true,
      isSkippedOptionFoil: c.isSkippedOption,
      text: buildFactStatementText(fakeFact, protagonistName),
      sceneKey: c.beat.sceneKey,
      beatId: c.beat.beatId,
    };
  });

  const statements = rng.shuffle([...trueStatements, ...foilStatements]);

  // Event Order task: 3..5 ordered beat cards when delta >= 0.3
  const orderTaskEnabled = DIFFICULTY_CONFIG.isOrderTaskEnabled(story.delta);
  const maxOrderCards = Math.min(story.beats.length, story.delta >= 0.7 ? 5 : story.delta >= 0.5 ? 4 : 3);
  const orderEvents = story.beats.slice(0, maxOrderCards).map((b, idx) => ({
    beatId: b.beatId,
    orderIndex: idx,
    sceneKey: b.sceneKey,
    label: b.eventSummaryLabel,
  }));

  return {
    ...story,
    allFacts,
    statements,
    orderEvents,
    orderTaskEnabled,
  };
}

/**
 * Generates an instantiated Story Weaver trial for any (seed, delta, locale).
 */
export function generateStoryTrial(params: {
  seed: number;
  delta: number;
  locale?: string;
  excludeSkeletonId?: string;
}): InstantiatedStory {
  const { seed, delta, locale = 'en-IN', excludeSkeletonId } = params;
  const clampedDelta = Math.min(1, Math.max(0, delta));
  const rng = createPRNG(seed);

  const skeletons = getSkeletonsForLocale(locale);
  const pool =
    excludeSkeletonId && skeletons.length > 1
      ? skeletons.filter((s) => s.id !== excludeSkeletonId)
      : skeletons;
  const skeleton = rng.pick(pool);

  const targetBeatCount = DIFFICULTY_CONFIG.getBeatsCount(clampedDelta);
  const charBudget = DIFFICULTY_CONFIG.getCharacterBudget(clampedDelta);
  const maxWordsPerBeat = DIFFICULTY_CONFIG.getMaxWordsPerBeat(clampedDelta);

  const allowedCharIds = new Set<string>([
    skeleton.protagonist.id,
    ...skeleton.secondaryCharacters.slice(0, Math.max(0, charBudget - 1)).map((c) => c.id),
  ]);

  const eligibleBeats = skeleton.beats.filter((beat) =>
    beat.characterIds.every((id) => allowedCharIds.has(id))
  );

  // Select core beats + mid/extended beats in canonical narrative order up to targetBeatCount
  const coreBeats = eligibleBeats.filter((b) => b.tier === 'core');
  const midBeats = eligibleBeats.filter((b) => b.tier === 'mid');
  const extBeats = eligibleBeats.filter((b) => b.tier === 'extended');

  const selectedSet = new Set<string>(coreBeats.map((b) => b.beatId));
  for (const b of [...midBeats, ...extBeats]) {
    if (selectedSet.size >= targetBeatCount) break;
    selectedSet.add(b.beatId);
  }

  const chosenTemplates: StoryBeatTemplate[] = eligibleBeats.filter((b) =>
    selectedSet.has(b.beatId)
  );

  // If charBudget==1 leaves only 4 eligible beats while targetBeatCount > 4, cap cleanly to eligible beats
  const beats: InstantiatedBeat[] = chosenTemplates.map((tmpl, orderIndex) => {
    const fixedFacts: StoryFact[] = tmpl.fixedFacts.map((ff) => ({
      id: ff.id,
      type: ff.type,
      canonicalValue: ff.canonicalValue,
      origin: 'storyteller',
      role: ff.role,
    }));

    let choiceSlot: InstantiatedBeat['choiceSlot'];
    let defaultChoiceFact: StoryFact[] = [];

    if (tmpl.choiceSlot) {
      const shuffledPool = rng.shuffle(tmpl.choiceSlot.pool);
      const optionCount = clampedDelta >= 0.45 ? 3 : 2;
      const presentedOptions = shuffledPool.slice(0, optionCount);
      // Pre-populate default choice so solver / offline tests have coherent beats before UI pick
      const initialChoice = presentedOptions[0]!;
      choiceSlot = {
        slotId: tmpl.choiceSlot.slotId,
        prompt: tmpl.choiceSlot.prompt,
        type: tmpl.choiceSlot.type,
        presentedOptions,
        pool: tmpl.choiceSlot.pool,
        chosenOption: initialChoice,
      };
      defaultChoiceFact = [
        {
          id: `${tmpl.beatId}_${tmpl.choiceSlot.slotId}`,
          type: tmpl.choiceSlot.type,
          canonicalValue: initialChoice.canonicalValue,
          origin: 'patient',
        },
      ];
    }

    const rawBeat: InstantiatedBeat = {
      beatId: tmpl.beatId,
      orderIndex,
      sceneKey: tmpl.sceneKey,
      facts: [...fixedFacts, ...defaultChoiceFact],
      fixedFacts,
      choiceSlot,
      templateSentences: tmpl.templateSentences,
      storytellerReaction: tmpl.storytellerReaction,
      realisedSentences: [],
      realisationMode: 'template',
      eventSummaryLabel: '',
    };

    return instantiateBeatTemplateProse(rawBeat);
  });

  const baseStory: InstantiatedStory = {
    skeletonId: skeleton.id,
    locale: skeleton.locale,
    title: skeleton.title,
    theme: skeleton.theme,
    sceneKey: skeleton.sceneKey,
    seed,
    delta: clampedDelta,
    maxWordsPerBeat,
    beats,
    allFacts: [],
    statements: [],
    orderEvents: [],
    orderTaskEnabled: false,
  };

  return rebuildDerivedStoryStatements(baseStory, skeleton.protagonist.name);
}

/**
 * Auditing helper to inspect any skeleton and all its choice pools for blocklist violations.
 */
export function inspectSkeletonForSafety(skeleton: StorySkeleton): string[] {
  const violations: string[] = [];
  const check = (text: string, where: string) => {
    for (const term of findBlockedTerms(text)) {
      violations.push(`${skeleton.id}:${where}:${term}`);
    }
  };

  check(skeleton.title, 'title');
  check(`${skeleton.protagonist.name} ${skeleton.protagonist.role}`, 'protagonist');
  for (const beat of skeleton.beats) {
    for (const f of beat.fixedFacts) check(f.canonicalValue, `${beat.beatId}:fact`);
    for (const s of beat.templateSentences) check(s.template, `${beat.beatId}:template`);
    if (beat.choiceSlot) {
      check(beat.choiceSlot.prompt, `${beat.beatId}:prompt`);
      for (const opt of beat.choiceSlot.pool) {
        check(`${opt.label} ${opt.canonicalValue}`, `${beat.beatId}:pool:${opt.id}`);
      }
    }
  }
  return violations;
}
