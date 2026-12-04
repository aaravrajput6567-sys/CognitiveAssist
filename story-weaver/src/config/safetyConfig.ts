import type { ThemeCategory } from '../types/story.ts';

/**
 * Approved gentle, positive everyday themes.
 */
export const THEME_ALLOWLIST: readonly ThemeCategory[] = [
  'food',
  'gardens',
  'friends',
  'small surprises',
  'animals',
  'celebrations',
  'weather',
  'crafts',
];

/**
 * Strictly blocked themes & stems enforced across all skeletons, pools, and Critic Gate checks.
 */
export const THEME_BLOCKLIST: readonly string[] = [
  'death',
  'dead',
  'die',
  'dying',
  'illness',
  'sick',
  'disease',
  'injury',
  'injured',
  'hurt',
  'hospital',
  'clinic',
  'doctor',
  'medicine',
  'pill',
  'pills',
  'violence',
  'violent',
  'fight',
  'danger',
  'dangerous',
  'getting lost',
  'lost forever',
  'memory loss',
  'dementia',
  'alzheimer',
  'loneliness',
  'lonely',
  'grief',
  'grieving',
  'mourn',
  'sorrow',
  'sadness',
  'crying',
  'wept',
  'money problems',
  'debt',
  'poverty',
  'poor',
  'accident',
  'accidents',
  'crash',
  'fear',
  'afraid',
  'scared',
  'terrified',
  'police',
  'arrest',
  'crime',
  'religion',
  'religious',
  'politics',
  'political',
  'election',
];

/**
 * Negative words / emotional tone terms rejected by Critic Gate sentiment filter.
 */
export const NEGATIVE_TONE_WORDS: readonly string[] = [
  'terrible',
  'awful',
  'miserable',
  'lonely',
  'helpless',
  'hopeless',
  'ruined',
  'brokenhearted',
  'angry',
  'furious',
  'horrible',
  'tragic',
  'weep',
  'heartbroken',
  'panic',
];

/**
 * Words banned from patient-facing UI messages, feedback, hints, and wrap-ups.
 */
export const BANNED_UI_WORDS: readonly string[] = [
  'wrong',
  'incorrect',
  'failed',
  'failure',
  'forgot',
  'forgotten',
  'mistake',
  'error',
  'bad score',
  'decline',
  'dementia',
];

/**
 * Memory/ability-claiming second-person patterns rejected in generated story prose.
 */
export const MEMORY_CLAIM_PATTERNS: readonly RegExp[] = [
  /\byou\s+(?:remember|remembered|recalled|recall|forgot|forget|memorized|know|can|could)\b/i,
  /\byour\s+(?:memory|brain|mind|recall|score)\b/i,
  /\bhelps?\s+(?:your|the)\s+memory\b/i,
];

/**
 * Small allowlist of capitalized sentence-starter function words & common everyday nouns
 * so the Critic Gate permits normal English sentences while catching hallucinated proper nouns.
 */
export const SENTENCE_STARTER_ALLOWLIST: ReadonlySet<string> = new Set([
  'the', 'a', 'an', 'in', 'on', 'at', 'by', 'under', 'near', 'with', 'from', 'to', 'for',
  'soon', 'later', 'next', 'then', 'everyone', 'today', 'this', 'that', 'these', 'those',
  'one', 'two', 'three', 'warm', 'fresh', 'sunny', 'gentle', 'happy', 'bright', 'sweet',
  'quiet', 'soft', 'morning', 'afternoon', 'evening', 'outside', 'inside', 'she', 'he',
  'they', 'it', 'we', 'her', 'his', 'their', 'every', 'all', 'both', 'many', 'some',
  'while', 'after', 'before', 'around', 'along', 'friendly', 'kind', 'cheerful', 'golden',
  'cool', 'breezy', 'rainy', 'smiling', 'proudly', 'slowly', 'softly', 'gently',
  'during', 'when', 'back', 'finally', 'seated', 'together', 'across', 'there',
  'diwali', 'monsoon', 'hindi', 'sunday', 'monday',
]);

/**
 * Function words & common everyday nouns permitted alongside fact tokens in beat sentences.
 */
export const COMMON_PROSE_WORDS: ReadonlySet<string> = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'with', 'without', 'into', 'onto', 'upon',
  'in', 'on', 'at', 'by', 'near', 'beside', 'under', 'over', 'from', 'to', 'for', 'of',
  'is', 'are', 'was', 'were', 'had', 'has', 'have', 'felt', 'feel', 'feels', 'made', 'make',
  'baked', 'cooked', 'carried', 'held', 'picked', 'placed', 'shared', 'opened', 'smiled',
  'laughed', 'walked', 'strolled', 'visited', 'arrived', 'found', 'spilled', 'poured',
  'painted', 'tied', 'hung', 'packed', 'wrapped', 'arranged', 'watered', 'planted',
  'warm', 'fresh', 'sunny', 'bright', 'gentle', 'happy', 'cheerful', 'joyful', 'sweet',
  'kind', 'golden', 'soft', 'cool', 'breezy', 'rainy', 'cozy', 'calm', 'glad', 'proud',
  'neighbour', 'neighbor', 'friend', 'family', 'home', 'house', 'door', 'room', 'table',
  'morning', 'afternoon', 'evening', 'day', 'sun', 'breeze', 'rain', 'air', 'light',
  'she', 'he', 'they', 'it', 'her', 'his', 'their', 'everyone', 'someone', 'together',
  'little', 'small', 'big', 'tall', 'red', 'yellow', 'green', 'blue', 'white', 'brass',
  'very', 'so', 'soon', 'then', 'later', 'next', 'still', 'just', 'right', 'out', 'up',
  'all', 'each', 'many', 'two', 'pair', 'cup', 'cups', 'plate', 'tray', 'box', 'bag',
  'story', 'gift', 'surprise', 'smile', 'tea', 'water', 'flower', 'flowers', 'leaf', 'leaves',
]);
