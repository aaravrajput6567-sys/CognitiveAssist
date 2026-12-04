import { BANNED_UI_WORDS } from '../config/safetyConfig.ts';
import type { EmotionState } from '../types/emotion.ts';
import type { HintLevel } from '../types/session.ts';
import type { InstantiatedBeat, StoryFact } from '../types/story.ts';

function containsBannedWord(text: string): string | null {
  const lower = text.toLowerCase();
  for (const word of BANNED_UI_WORDS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`\\b${escaped}\\b`, 'i').test(lower)) {
      return word;
    }
  }
  return null;
}

function safeMessage(text: string): string {
  const found = containsBannedWord(text);
  if (found) {
    throw new Error(`Banned patient message word "${found}" detected in "${text}".`);
  }
  return text;
}

const SCENE_LABELS: Record<string, string> = {
  bakery: 'warm bakery',
  garden: 'courtyard garden',
  river: 'quiet riverside',
  bazaar: 'morning bazaar',
  terrace: 'breezy rooftop terrace',
  kitchen: 'cozy kitchen',
  courtyard: 'sunny courtyard',
  postoffice: 'shady banyan lane',
  grove: 'mango orchard',
  library: 'quiet reading room',
};

export const MESSAGE_SERVICE = {
  BANNED_WORDS: BANNED_UI_WORDS,

  getWelcomeNarratorMessage(): string {
    return safeMessage(
      'Namaste! I am Dadi Asha. Together we will weave gentle everyday stories and enjoy looking back at the scenes.'
    );
  },

  getEncouragementAfterStoryQuestions(): string {
    return safeMessage(
      'Thank you for sharing your story choices! Some story details blend together easily — here is the full tale we created together.'
    );
  },

  getChoiceWarmNote(reaction?: string): string {
    return safeMessage(reaction || 'What a warm, cheerful detail for our story!');
  },

  getGentleTaskDifficultyNote(): string {
    return safeMessage('That detail was easy to mix up — lots happened in that chapter.');
  },

  getEmotionSupportMessage(state: EmotionState): string {
    switch (state) {
      case 'anxious':
        return safeMessage(
          'Take all the time you like. These chapters have plenty of small details, so we can keep things relaxed.'
        );
      case 'frustrated':
        return safeMessage(
          'Let us make the next story lighter and easier, or take a short breather whenever you wish.'
        );
      case 'fatigued':
        return safeMessage(
          'You have woven lovely stories today! Would you like to wrap up warmly now?'
        );
      case 'engaged':
      case 'calm':
      default:
        return safeMessage('Enjoying each chapter together at your own comfortable pace.');
    }
  },

  getTieredHintMessage(params: {
    level: HintLevel;
    focusFact?: StoryFact;
    focusBeat?: InstantiatedBeat;
  }): string {
    const { level, focusFact, focusBeat } = params;
    if (level === 1) {
      const sceneLabel = SCENE_LABELS[focusBeat?.sceneKey ?? ''] ?? 'story setting';
      return safeMessage(`Gentle hint: Think back to the ${sceneLabel} in our story.`);
    }
    if (level === 2) {
      return safeMessage(
        'Helpful picture guide: Look at the illustrated scene above for a helpful visual cue.'
      );
    }
    if (level === 3 && focusBeat) {
      const line = focusBeat.realisedSentences.map((s) => s.text).join(' ');
      return safeMessage(`Storyteller replay: "${line}"`);
    }
    if (focusFact) {
      return safeMessage(`Storyteller note: Look out for details about "${focusFact.canonicalValue}".`);
    }
    return safeMessage('Take a relaxed look back at the scene we pictured together.');
  },

  getWrapUpMessage(): string {
    return safeMessage(
      'Thank you for weaving these warm stories together today! Every tale you helped shape was wonderful.'
    );
  },

  getAllTemplateMessages(): string[] {
    return [
      this.getWelcomeNarratorMessage(),
      this.getEncouragementAfterStoryQuestions(),
      this.getChoiceWarmNote(),
      this.getGentleTaskDifficultyNote(),
      this.getEmotionSupportMessage('calm'),
      this.getEmotionSupportMessage('anxious'),
      this.getEmotionSupportMessage('frustrated'),
      this.getEmotionSupportMessage('fatigued'),
      this.getTieredHintMessage({ level: 1 }),
      this.getTieredHintMessage({ level: 2 }),
      this.getWrapUpMessage(),
    ];
  },
};
