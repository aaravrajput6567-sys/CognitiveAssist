import { DIFFICULTY_CONFIG } from '../config/difficultyConfig.ts';
import { IRRELEVANT_CHATTER } from '../config/chatterTemplates.ts';
import {
  HIDING_SPOTS,
  MISSING_ITEMS,
  NPCS,
  PROPERTY_PHRASES,
} from '../config/worldConfig.ts';
import type {
  Clue,
  MysteryPuzzle,
  NpcDialogueTurn,
  RecognitionStatement,
} from '../types/puzzle.ts';
import type { HidingSpot, MissingItemDef, NPCCharacter, SpotProperty } from '../types/world.ts';
import { createPRNG } from './prng.ts';
import { hasUniqueSolution, solveConsistentSpots } from './solver.ts';

export interface GeneratePuzzleOptions {
  seed: number;
  delta: number;
  forgetfulNpc?: boolean;
  excludeItemId?: string;
}

function buildPropertyClueText(item: MissingItemDef, prop: SpotProperty): string {
  const phrase = PROPERTY_PHRASES[prop];
  return `The ${item.label} ${item.pluralVerb} ${phrase}.`;
}

function buildExcludeClueText(item: MissingItemDef, room: string): string {
  return `I checked the ${room}, and the ${item.label} ${item.pluralVerb} not there.`;
}

function buildAdjacentClueText(item: MissingItemDef, adjacentLabel: string): string {
  return `The ${item.label} ${item.pluralVerb} right next to the ${adjacentLabel}.`;
}

export function generateMysteryPuzzle(options: GeneratePuzzleOptions): MysteryPuzzle {
  const { seed, delta, forgetfulNpc = false, excludeItemId } = options;
  const clampedDelta = Math.max(0, Math.min(1, delta));
  const rng = createPRNG(seed);

  // 1. Scale world counts by delta
  const spotCount = DIFFICULTY_CONFIG.getSpotCount(clampedDelta);
  const npcCount = DIFFICULTY_CONFIG.getNpcCount(clampedDelta);
  const chatterPerNpc = DIFFICULTY_CONFIG.getChatterCountPerNpc(clampedDelta);
  const foilCount = DIFFICULTY_CONFIG.getFoilCount(clampedDelta);
  const allowAdjacent = DIFFICULTY_CONFIG.isAdjacentClueEnabled(clampedDelta);

  // Select spots & NPCs deterministically
  const spots: HidingSpot[] = HIDING_SPOTS.slice(0, spotCount);
  const shuffledNpcs = rng.shuffle(NPCS).slice(0, npcCount);

  // Select item & true hiding spot
  const itemPool = excludeItemId
    ? MISSING_ITEMS.filter((it) => it.id !== excludeItemId)
    : MISSING_ITEMS;
  const item = rng.pick(itemPool);
  const targetSpot = rng.pick(spots);

  // Determine reliable NPCs vs optional forgetful NPC
  let forgetfulNpcObj: NPCCharacter | null = null;
  let reliableNpcs = shuffledNpcs;
  if (forgetfulNpc && shuffledNpcs.length >= 2) {
    forgetfulNpcObj = shuffledNpcs[shuffledNpcs.length - 1]!;
    reliableNpcs = shuffledNpcs.slice(0, shuffledNpcs.length - 1);
  }

  // 2. Build candidate true clues for targetSpot
  const selectedClues: Clue[] = [];
  let clueCounter = 1;

  const nextClueId = () => `clue_${seed}_${clueCounter++}`;

  // Try 1-2 informative PROPERTY clues first (must narrow candidates)
  const targetProps = rng.shuffle(targetSpot.properties);
  for (const prop of targetProps) {
    const candidateClue: Clue = {
      id: nextClueId(),
      type: 'PROPERTY',
      npcId: '',
      text: buildPropertyClueText(item, prop),
      requiredProperty: prop,
    };
    const before = solveConsistentSpots(spots, selectedClues).length;
    const after = solveConsistentSpots(spots, [...selectedClues, candidateClue]).length;
    if (after < before && after >= 1) {
      selectedClues.push(candidateClue);
      if (selectedClues.length >= 2) break;
    }
  }

  // If delta >= 0.6 and still > 1 candidate, optionally add 1 ADJACENT clue
  if (
    allowAdjacent &&
    targetSpot.adjacentTo &&
    targetSpot.adjacentLabel &&
    solveConsistentSpots(spots, selectedClues).length > 1
  ) {
    selectedClues.push({
      id: nextClueId(),
      type: 'ADJACENT',
      npcId: '',
      text: buildAdjacentClueText(item, targetSpot.adjacentLabel),
      requiredAdjacent: targetSpot.adjacentTo,
    });
  }

  // Add EXCLUDE clues for remaining wrong spots until exactly 1 spot remains
  const wrongSpots = rng.shuffle(spots.filter((s) => s.id !== targetSpot.id));
  const usedExcludedIds = new Set<string>();

  for (const wrong of wrongSpots) {
    const remaining = solveConsistentSpots(spots, selectedClues);
    if (remaining.length <= 1) break;

    // Only exclude rooms still in remaining candidates
    if (!remaining.some((r) => r.id === wrong.id)) continue;

    selectedClues.push({
      id: nextClueId(),
      type: 'EXCLUDE',
      npcId: '',
      text: buildExcludeClueText(item, wrong.room),
      excludedSpotId: wrong.id,
      excludedRoom: wrong.room,
    });
    usedExcludedIds.add(wrong.id);
  }

  // Ensure every reliable NPC has at least 1 true clue (and at most 2)
  for (const wrong of wrongSpots) {
    if (selectedClues.length >= reliableNpcs.length) break;
    if (usedExcludedIds.has(wrong.id)) continue;
    selectedClues.push({
      id: nextClueId(),
      type: 'EXCLUDE',
      npcId: '',
      text: buildExcludeClueText(item, wrong.room),
      excludedSpotId: wrong.id,
      excludedRoom: wrong.room,
    });
    usedExcludedIds.add(wrong.id);
  }

  // Cap clues at 2 per reliable NPC while strictly preserving unique solution
  const maxClues = reliableNpcs.length * 2;
  if (selectedClues.length > maxClues) {
    // Keep essential clues in order from the back if needed, ensuring uniqueness
    const trimmed: Clue[] = [];
    for (const c of selectedClues) {
      if (trimmed.length < maxClues) {
        trimmed.push(c);
      }
    }
    if (hasUniqueSolution(spots, trimmed, targetSpot.id)) {
      selectedClues.splice(0, selectedClues.length, ...trimmed);
    }
  }

  // Final uniqueness verification fallback (should never trigger, but guarantees invariant)
  if (!hasUniqueSolution(spots, selectedClues, targetSpot.id)) {
    const remaining = solveConsistentSpots(spots, selectedClues);
    for (const rem of remaining) {
      if (rem.id !== targetSpot.id) {
        selectedClues.push({
          id: nextClueId(),
          type: 'EXCLUDE',
          npcId: '',
          text: buildExcludeClueText(item, rem.room),
          excludedSpotId: rem.id,
          excludedRoom: rem.room,
        });
      }
    }
  }

  // 3. Assign reliable clues round-robin to reliable NPCs
  const cluesByNpc = new Map<string, Clue[]>();
  for (const npc of shuffledNpcs) {
    cluesByNpc.set(npc.id, []);
  }

  selectedClues.forEach((clue, idx) => {
    const owner = reliableNpcs[idx % reliableNpcs.length]!;
    clue.npcId = owner.id;
    cluesByNpc.get(owner.id)!.push(clue);
  });

  // Optional forgetful NPC gets 1 openly-flagged unreliable remark (never silently false)
  if (forgetfulNpcObj) {
    const otherWrong = wrongSpots[0] ?? spots.find((s) => s.id !== targetSpot.id)!;
    const unreliableClue: Clue = {
      id: nextClueId(),
      type: 'EXCLUDE',
      npcId: forgetfulNpcObj.id,
      text: `I often get mixed up, so please double-check me: maybe the ${item.label} ${item.pluralVerb} near the ${otherWrong.room}?`,
      isUnreliable: true,
    };
    cluesByNpc.get(forgetfulNpcObj.id)!.push(unreliableClue);
  }

  // 4. Build NPC dialogue turns with 0..2 location-free chatty sentences
  const chatterPool = rng.shuffle(IRRELEVANT_CHATTER);
  let chatterIdx = 0;
  const nextChatter = (): string => {
    const line = chatterPool[chatterIdx % chatterPool.length]!;
    chatterIdx++;
    return line;
  };

  const dialogueTurns: NpcDialogueTurn[] = shuffledNpcs.map((npc) => {
    const npcClues = cluesByNpc.get(npc.id) ?? [];
    const chatterLines: string[] = [];
    for (let i = 0; i < chatterPerNpc; i++) {
      chatterLines.push(nextChatter());
    }
    const chatterBefore = chatterLines.slice(0, Math.ceil(chatterLines.length / 2));
    const chatterAfter = chatterLines.slice(Math.ceil(chatterLines.length / 2));

    const spokenLines = [
      ...chatterBefore,
      ...npcClues.map((c) => c.text),
      ...chatterAfter,
    ];

    return {
      npc,
      clues: npcClues,
      chatterBefore,
      chatterAfter,
      spokenLines,
      isForgetful: forgetfulNpcObj?.id === npc.id,
    };
  });

  // All true reliable clues (used for Source attribution and Recognition)
  const reliableClues = selectedClues;

  // 5. Generate plausible foil statements that NEVER equal any true spoken clue
  const trueTextSet = new Set(reliableClues.map((c) => c.text));
  const candidateFoils: string[] = [];

  // Foil type A: Exclude the TRUE target room (never said because all clues are true!)
  candidateFoils.push(buildExcludeClueText(item, targetSpot.room));

  // Foil type B: Exclude rooms that weren't actually excluded in spoken clues
  for (const s of spots) {
    const txt = buildExcludeClueText(item, s.room);
    if (!trueTextSet.has(txt) && s.id !== targetSpot.id) {
      candidateFoils.push(txt);
    }
  }

  // Foil type C: Properties that do NOT belong to targetSpot
  const allProps = Object.keys(PROPERTY_PHRASES) as SpotProperty[];
  for (const p of allProps) {
    if (!targetSpot.properties.includes(p)) {
      const txt = buildPropertyClueText(item, p);
      if (!trueTextSet.has(txt)) {
        candidateFoils.push(txt);
      }
    }
  }

  // Foil type D: Adjacent landmarks from other spots
  for (const s of spots) {
    if (s.id !== targetSpot.id && s.adjacentLabel) {
      const txt = buildAdjacentClueText(item, s.adjacentLabel);
      if (!trueTextSet.has(txt)) {
        candidateFoils.push(txt);
      }
    }
  }

  const uniqueFoils = Array.from(new Set(candidateFoils)).filter((f) => !trueTextSet.has(f));
  const chosenFoils = rng.shuffle(uniqueFoils).slice(0, foilCount);

  const trueStatements: RecognitionStatement[] = reliableClues.map((c) => ({
    id: `stmt_${c.id}`,
    text: c.text,
    isFoil: false,
    clueId: c.id,
    npcId: c.npcId,
  }));

  const foilStatements: RecognitionStatement[] = chosenFoils.map((text, idx) => ({
    id: `foil_${seed}_${idx + 1}`,
    text,
    isFoil: true,
  }));

  // Keep total recognition statements between 4 and 8
  const recognitionStatements = rng.shuffle([...trueStatements, ...foilStatements]).slice(0, 8);

  return {
    seed,
    delta: clampedDelta,
    item,
    spots,
    targetSpot,
    npcs: shuffledNpcs,
    forgetfulNpcId: forgetfulNpcObj?.id ?? null,
    clues: reliableClues,
    dialogueTurns,
    recognitionStatements,
  };
}
