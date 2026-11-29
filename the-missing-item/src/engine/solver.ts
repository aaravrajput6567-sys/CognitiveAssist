import type { Clue } from '../types/puzzle.ts';
import type { HidingSpot } from '../types/world.ts';

/**
 * Evaluates whether a candidate hiding spot satisfies a single clue.
 * Clues marked isUnreliable (from a forgetful NPC when enabled) are ignored
 * by the strict constraint set so the puzzle remains logically solvable.
 */
export function spotMatchesClue(spot: HidingSpot, clue: Clue): boolean {
  if (clue.isUnreliable) return true;

  switch (clue.type) {
    case 'EXCLUDE':
      if (clue.excludedSpotId && spot.id === clue.excludedSpotId) return false;
      if (clue.excludedRoom && spot.room === clue.excludedRoom) return false;
      return true;

    case 'PROPERTY':
      if (!clue.requiredProperty) return true;
      return spot.properties.includes(clue.requiredProperty);

    case 'ADJACENT':
      if (!clue.requiredAdjacent) return true;
      return spot.adjacentTo === clue.requiredAdjacent;

    default:
      return true;
  }
}

/**
 * Returns all spots from the candidate pool consistent with every reliable clue.
 */
export function solveConsistentSpots(
  spots: readonly HidingSpot[],
  clues: readonly Clue[]
): HidingSpot[] {
  return spots.filter((spot) => clues.every((clue) => spotMatchesClue(spot, clue)));
}

/**
 * Verifies that applying all reliable clues leaves exactly one unique hiding spot,
 * and that spot equals targetSpotId.
 */
export function hasUniqueSolution(
  spots: readonly HidingSpot[],
  clues: readonly Clue[],
  targetSpotId: string
): boolean {
  const consistent = solveConsistentSpots(spots, clues);
  return consistent.length === 1 && consistent[0]!.id === targetSpotId;
}
