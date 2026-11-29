export type SpotProperty =
  | 'soft'
  | 'high'
  | 'near-window'
  | 'outdoors'
  | 'wooden'
  | 'hallway';

export type BadgeShape = 'circle' | 'triangle' | 'square' | 'star' | 'diamond';

export interface MissingItemDef {
  id: string;
  label: string;
  pluralVerb: 'is' | 'are';
  pronoun: 'it' | 'they';
  iconKey: 'glasses' | 'keys' | 'purse' | 'remote' | 'umbrella' | 'letter';
}

export interface HidingSpot {
  id: string;
  name: string;
  room: string;
  iconKey: string;
  properties: SpotProperty[];
  adjacentTo?: string;
  adjacentLabel?: string;
  /** SVG layout coordinates inside the 800x480 house blueprint */
  svgX: number;
  svgY: number;
}

export interface NPCCharacter {
  id: string;
  name: string;
  relation: string;
  color: string;
  badgeBg: string;
  shape: BadgeShape;
  hairColor: string;
  shirtColor: string;
  skinTone: string;
  voicePitch: number;
  voiceRate: number;
}
