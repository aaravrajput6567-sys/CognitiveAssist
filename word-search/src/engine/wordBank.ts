export interface ThemedWordPack {
  themeName: string;
  shortWords: string[]; // 3-4 letters (easy / 5x5 grids)
  mediumWords: string[]; // 4-5 letters (6x6 / 7x7 grids)
}

export const HIGHLIGHT_COLORS: readonly string[] = [
  '#22D3EE', // Vivid Cyan (like TAG in reference)
  '#FDE047', // Bright Sunny Yellow (like EGG in reference)
  '#86EFAC', // Soft Mint Green
  '#F9A8D4', // Warm Rose Pink
  '#C4B5FD', // Soft Lavender
  '#FDBA74', // Peach Amber
];

export const WORD_PACKS: readonly ThemedWordPack[] = [
  {
    themeName: 'Morning Farm & Kitchen',
    shortWords: ['TAG', 'EGG', 'RAT', 'CUP', 'TEA', 'POT', 'PAN', 'OAT'],
    mediumWords: ['CHAI', 'ROTI', 'MILK', 'BOWL', 'CAKE', 'HONEY', 'TOAST', 'PLATE'],
  },
  {
    themeName: 'Sunny Courtyard Garden',
    shortWords: ['SUN', 'BEE', 'BUD', 'DEW', 'ANT', 'FIG', 'NUT', 'HAY'],
    mediumWords: ['ROSE', 'LEAF', 'TREE', 'BIRD', 'SEED', 'POND', 'RAIN', 'BLOOM'],
  },
  {
    themeName: 'Cozy Home Favorites',
    shortWords: ['MAT', 'RUG', 'BED', 'HAT', 'FAN', 'KEY', 'PEN', 'JAR'],
    mediumWords: ['LAMP', 'BOOK', 'BELL', 'DOOR', 'SOFA', 'GATE', 'CLOCK', 'CHAIR'],
  },
  {
    themeName: 'Festive Street & River',
    shortWords: ['JOY', 'SKY', 'RED', 'GEM', 'BUS', 'CAR', 'ROW', 'OAR'],
    mediumWords: ['BOAT', 'KITE', 'STAR', 'MOON', 'GOLD', 'RICE', 'DIYA', 'SONG'],
  },
];
