import type { Clue, NpcDialogueTurn } from '../types/puzzle.ts';
import type { NPCCharacter } from '../types/world.ts';

/**
 * Strictly prohibited words anywhere in patient-facing messaging.
 * Covered by unit tests to ensure dignified, non-punitive feedback.
 */
export const BANNED_WORDS = [
  'wrong',
  'incorrect',
  'failed',
  'forgot',
  'failure',
  'mistake',
  'error',
] as const;

export function containsBannedWord(text: string): boolean {
  const lower = text.toLowerCase();
  return BANNED_WORDS.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
}

export const MESSAGE_SERVICE = {
  getEncouragementAfterAnswer(isMatch: boolean, spotName: string, itemLabel: string): string {
    if (isMatch) {
      return `Wonderful! You spotted the ${itemLabel} right at the ${spotName}.`;
    }
    return `Here it is — the ${itemLabel} was resting at the ${spotName}. Lots of people talked at once there, so every clue takes a moment to piece together.`;
  },

  getTaskAttributionNudge(): string {
    return 'Lots of people talked at once there! Take all the time you need to look over the clues.';
  },

  getEmotionSupportMessage(state: 'anxious' | 'frustrated' | 'fatigued'): string {
    if (state === 'fatigued') {
      return 'We have shared a lovely set of mysteries together today. Would you like to pause or wrap up?';
    }
    if (state === 'frustrated') {
      return 'Lots of friendly voices spoke at once! We can open a helpful hint or switch to a simpler mystery anytime.';
    }
    return 'No hurry at all — take a comfortable breath and explore the clues at your own pace.';
  },

  getTieredHintMessage(params: {
    level: 1 | 2 | 3;
    clues: readonly Clue[];
    turns: readonly NpcDialogueTurn[];
    npcs: readonly NPCCharacter[];
  }): string {
    const { level, clues, turns, npcs } = params;
    const firstClue = clues[0];
    const speaker = firstClue ? npcs.find((n) => n.id === firstClue.npcId) : undefined;

    if (level === 1) {
      if (firstClue?.excludedRoom) {
        return `Gentle nudge: think about who spoke about the ${firstClue.excludedRoom}.`;
      }
      if (speaker) {
        return `Gentle nudge: think back to what ${speaker.name} shared with you first.`;
      }
      return 'Gentle nudge: think back to the places our neighbours mentioned.';
    }

    if (level === 2) {
      const counts = turns
        .filter((t) => !t.isForgetful)
        .map((t) => `${t.npc.name} (${t.clues.length})`)
        .join(', ');
      return `Clue count by speaker: ${counts}. Only spots matching every clue stay active below.`;
    }

    if (firstClue && speaker) {
      return `Notebook replay — ${speaker.name} said: "${firstClue.text}"`;
    }
    return 'Notebook open: review the shared clues above before choosing a spot.';
  },

  getWrapUpMessage(): string {
    return 'Thank you for solving today’s home mysteries together. Every conversation and clue was a pleasure to explore with you!';
  },
};
