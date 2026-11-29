import type { HidingSpot, MissingItemDef, NPCCharacter, SpotProperty } from '../types/world.ts';

/**
 * Localizable non-safety-critical everyday items.
 * Never includes medication or anything safety-critical.
 */
export const MISSING_ITEMS: MissingItemDef[] = [
  { id: 'glasses', label: 'reading glasses', pluralVerb: 'are', pronoun: 'they', iconKey: 'glasses' },
  { id: 'keys', label: 'house keys', pluralVerb: 'are', pronoun: 'they', iconKey: 'keys' },
  { id: 'purse', label: 'handbag', pluralVerb: 'is', pronoun: 'it', iconKey: 'purse' },
  { id: 'remote', label: 'TV remote', pluralVerb: 'is', pronoun: 'it', iconKey: 'remote' },
  { id: 'umbrella', label: 'umbrella', pluralVerb: 'is', pronoun: 'it', iconKey: 'umbrella' },
  { id: 'letter', label: 'family letter', pluralVerb: 'is', pronoun: 'it', iconKey: 'letter' },
];

export const PROPERTY_PHRASES: Record<SpotProperty, string> = {
  soft: 'resting on something soft',
  high: 'placed up on a high spot',
  'near-window': 'sitting near a window',
  outdoors: 'outdoors in the fresh air',
  wooden: 'on something made of wood',
  hallway: 'along the hallway',
};

/**
 * 8 friendly home hiding spots across distinct rooms, ordered so every prefix
 * of 4..8 spots yields rich orthogonal properties for the puzzle solver.
 */
export const HIDING_SPOTS: HidingSpot[] = [
  {
    id: 'kitchen_table',
    name: 'Kitchen Table',
    room: 'Kitchen',
    iconKey: 'utensils',
    properties: ['wooden'],
    adjacentTo: 'teapot',
    adjacentLabel: 'brass teapot',
    svgX: 145,
    svgY: 130,
  },
  {
    id: 'sofa',
    name: 'Living Room Sofa',
    room: 'Living Room',
    iconKey: 'sofa',
    properties: ['soft', 'near-window'],
    adjacentTo: 'lamp',
    adjacentLabel: 'tall floor lamp',
    svgX: 395,
    svgY: 130,
  },
  {
    id: 'bedroom_drawer',
    name: 'Bedroom Drawer',
    room: 'Bedroom',
    iconKey: 'archive',
    properties: ['wooden', 'high'],
    adjacentTo: 'clock',
    adjacentLabel: 'bedside clock',
    svgX: 645,
    svgY: 130,
  },
  {
    id: 'garden_bench',
    name: 'Garden Bench',
    room: 'Garden',
    iconKey: 'trees',
    properties: ['outdoors', 'wooden'],
    adjacentTo: 'birdbath',
    adjacentLabel: 'stone birdbath',
    svgX: 590,
    svgY: 405,
  },
  {
    id: 'hall_shelf',
    name: 'Hallway Shelf',
    room: 'Hallway',
    iconKey: 'layers',
    properties: ['high', 'wooden', 'hallway'],
    adjacentTo: 'mirror',
    adjacentLabel: 'hallway mirror',
    svgX: 395,
    svgY: 280,
  },
  {
    id: 'bathroom_cabinet',
    name: 'Bathroom Cabinet',
    room: 'Bathroom',
    iconKey: 'droplets',
    properties: ['high'],
    adjacentTo: 'towel_rack',
    adjacentLabel: 'towel rack',
    svgX: 645,
    svgY: 280,
  },
  {
    id: 'porch',
    name: 'Front Porch Chair',
    room: 'Porch',
    iconKey: 'sun',
    properties: ['outdoors', 'soft'],
    adjacentTo: 'lantern',
    adjacentLabel: 'porch lantern',
    svgX: 195,
    svgY: 405,
  },
  {
    id: 'window_sill',
    name: 'Study Window Sill',
    room: 'Study',
    iconKey: 'book',
    properties: ['near-window', 'wooden'],
    adjacentTo: 'vase',
    adjacentLabel: 'marigold vase',
    svgX: 145,
    svgY: 280,
  },
];

/**
 * 5 Indian neighbours & family members, each with a distinct colour AND shape badge.
 * Colour is never the sole cue.
 */
export const NPCS: NPCCharacter[] = [
  {
    id: 'npc_savitri',
    name: 'Savitri',
    relation: 'Next-door Neighbour',
    color: '#D97706',
    badgeBg: '#FEF3C7',
    shape: 'circle',
    hairColor: '#CBD5E1',
    shirtColor: '#F59E0B',
    skinTone: '#D69E74',
    voicePitch: 1.08,
    voiceRate: 0.9,
  },
  {
    id: 'npc_ramesh',
    name: 'Ramesh',
    relation: 'Husband',
    color: '#2563EB',
    badgeBg: '#DBEAFE',
    shape: 'square',
    hairColor: '#94A3B8',
    shirtColor: '#3B82F6',
    skinTone: '#C68B59',
    voicePitch: 0.88,
    voiceRate: 0.88,
  },
  {
    id: 'npc_ananya',
    name: 'Ananya',
    relation: 'Daughter',
    color: '#15803D',
    badgeBg: '#DCFCE7',
    shape: 'triangle',
    hairColor: '#1E293B',
    shirtColor: '#22C55E',
    skinTone: '#D9A077',
    voicePitch: 1.15,
    voiceRate: 0.92,
  },
  {
    id: 'npc_mohan',
    name: 'Mohan',
    relation: 'Morning Walk Friend',
    color: '#7C3AED',
    badgeBg: '#EDE9FE',
    shape: 'diamond',
    hairColor: '#64748B',
    shirtColor: '#8B5CF6',
    skinTone: '#B87B4C',
    voicePitch: 0.92,
    voiceRate: 0.88,
  },
  {
    id: 'npc_kavya',
    name: 'Kavya',
    relation: 'Granddaughter',
    color: '#DB2777',
    badgeBg: '#FCE7F3',
    shape: 'star',
    hairColor: '#0F172A',
    shirtColor: '#EC4899',
    skinTone: '#DFAA83',
    voicePitch: 1.22,
    voiceRate: 0.94,
  },
];
