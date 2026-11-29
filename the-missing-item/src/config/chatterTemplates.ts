/**
 * Irrelevant chatty sentences used as built-in interference during encoding.
 * INVARIANT: Must NEVER contain any room name, hiding-spot name, landmark, or spatial property.
 */
export const IRRELEVANT_CHATTER: string[] = [
  'What a pleasant morning breeze we are having today.',
  'I listened to old classical melodies on the radio earlier.',
  'The jasmine flowers smell so fresh after the morning dew.',
  'We just brewed a fresh pot of cardamom chai.',
  'A cheerful little koel was singing earlier this morning.',
  'It feels like a wonderful day for a relaxed afternoon chat.',
  'I finished reading the morning newspaper a little while ago.',
  'The mango chutney we made last week turned out delicious.',
  'I saw two colourful butterflies fluttering past earlier.',
  'Everyone in the family is doing very well this week.',
  'I watered the tulsi plant right after sunrise today.',
  'Maybe we can share some warm pakoras later in the evening.',
];

/**
 * Gentle matching pairs used in the Retention Distractor mini-task.
 */
export const RETENTION_PAIR_THEMES = [
  { id: 'tea', label: 'Warm Chai Cup', iconKey: 'Coffee', color: '#D97706' },
  { id: 'flower', label: 'Marigold Bloom', iconKey: 'Flower2', color: '#E11D48' },
  { id: 'sun', label: 'Morning Sun', iconKey: 'Sun', color: '#F59E0B' },
  { id: 'music', label: 'Sweet Melody', iconKey: 'Music', color: '#2563EB' },
  { id: 'leaf', label: 'Tulsi Leaf', iconKey: 'Leaf', color: '#15803D' },
  { id: 'book', label: 'Story Book', iconKey: 'BookOpen', color: '#7C3AED' },
] as const;
