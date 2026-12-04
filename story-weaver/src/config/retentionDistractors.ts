export interface DistractorTheme {
  id: string;
  label: string;
  iconKey: 'Tea' | 'Flower' | 'Sun' | 'Music' | 'Leaf' | 'Book';
  color: string;
}

export const RETENTION_PAIR_THEMES: readonly DistractorTheme[] = [
  { id: 'tea', label: 'Masala Chai', iconKey: 'Tea', color: '#B45309' },
  { id: 'flower', label: 'Marigold', iconKey: 'Flower', color: '#D97706' },
  { id: 'sun', label: 'Morning Sun', iconKey: 'Sun', color: '#CA8A04' },
  { id: 'music', label: 'Flute Tune', iconKey: 'Music', color: '#2563EB' },
  { id: 'leaf', label: 'Mango Leaf', iconKey: 'Leaf', color: '#15803D' },
  { id: 'book', label: 'Storybook', iconKey: 'Book', color: '#7C3AED' },
];
