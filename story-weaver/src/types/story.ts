export type FactType =
  | 'character'
  | 'place'
  | 'object'
  | 'action'
  | 'feeling'
  | 'weather_time'
  | 'outcome';

export type FactOrigin = 'patient' | 'storyteller';

export type ThemeCategory =
  | 'food'
  | 'gardens'
  | 'friends'
  | 'small surprises'
  | 'animals'
  | 'celebrations'
  | 'weather'
  | 'crafts';

export type SceneArtKey =
  | 'bakery'
  | 'garden'
  | 'river'
  | 'bazaar'
  | 'terrace'
  | 'kitchen'
  | 'courtyard'
  | 'postoffice'
  | 'grove'
  | 'library';

export interface StoryFact {
  id: string;
  type: FactType;
  canonicalValue: string;
  origin: FactOrigin;
  /** Optional display label when canonicalValue needs friendly statement phrasing */
  role?: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
  canonicalValue: string;
  iconKey: string;
}

export interface StoryBeatTemplate {
  beatId: string;
  sceneKey: SceneArtKey;
  /** Core structural beats always included; middle beats scale with delta */
  tier: 'core' | 'mid' | 'extended';
  characterIds: string[];
  fixedFacts: Array<{
    id: string;
    type: FactType;
    canonicalValue: string;
    role?: string;
  }>;
  choiceSlot?: {
    slotId: string;
    prompt: string;
    type: FactType;
    pool: ChoiceOption[];
  };
  /** Template sentences referencing {{factId}} or {{choice}} */
  templateSentences: Array<{
    template: string;
    factIds: string[];
  }>;
  storytellerReaction?: string;
}

export interface StorySkeleton {
  id: string;
  locale: string;
  title: string;
  theme: ThemeCategory;
  sceneKey: SceneArtKey;
  protagonist: {
    id: string;
    name: string;
    role: string;
  };
  secondaryCharacters: Array<{
    id: string;
    name: string;
    role: string;
  }>;
  beats: StoryBeatTemplate[];
}

export interface InstantiatedBeat {
  beatId: string;
  orderIndex: number;
  sceneKey: SceneArtKey;
  facts: StoryFact[];
  fixedFacts: StoryFact[];
  choiceSlot?: {
    slotId: string;
    prompt: string;
    type: FactType;
    presentedOptions: ChoiceOption[];
    pool: ChoiceOption[];
    chosenOption?: ChoiceOption;
  };
  templateSentences: Array<{
    template: string;
    factIds: string[];
  }>;
  storytellerReaction?: string;
  realisedSentences: Array<{
    text: string;
    factIds: string[];
  }>;
  realisationMode: 'template' | 'llm';
  eventSummaryLabel: string;
}

export interface RecognitionStatement {
  id: string;
  factId: string;
  factType: FactType;
  origin: FactOrigin;
  isFoil: boolean;
  isSkippedOptionFoil: boolean;
  text: string;
  sceneKey: SceneArtKey;
  beatId: string;
}

export interface InstantiatedStory {
  skeletonId: string;
  locale: string;
  title: string;
  theme: ThemeCategory;
  sceneKey: SceneArtKey;
  seed: number;
  delta: number;
  maxWordsPerBeat: number;
  beats: InstantiatedBeat[];
  allFacts: StoryFact[];
  statements: RecognitionStatement[];
  orderEvents: Array<{
    beatId: string;
    orderIndex: number;
    sceneKey: SceneArtKey;
    label: string;
  }>;
  orderTaskEnabled: boolean;
}
