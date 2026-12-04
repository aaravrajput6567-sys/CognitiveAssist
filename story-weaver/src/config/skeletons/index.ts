import type { StorySkeleton } from '../../types/story.ts';
import { EN_IN_SKELETONS } from './enInSkeletons.ts';

const LOCALE_REGISTRY: Record<string, StorySkeleton[]> = {
  'en-IN': EN_IN_SKELETONS,
  en: EN_IN_SKELETONS,
};

export function getSkeletonsForLocale(locale: string): StorySkeleton[] {
  return LOCALE_REGISTRY[locale] ?? EN_IN_SKELETONS;
}

export function getAvailableLocales(): string[] {
  return Object.keys(LOCALE_REGISTRY);
}

export { EN_IN_SKELETONS };
