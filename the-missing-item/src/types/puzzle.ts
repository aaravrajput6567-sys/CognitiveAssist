import type { HidingSpot, MissingItemDef, NPCCharacter, SpotProperty } from './world.ts';

export type ClueType = 'EXCLUDE' | 'PROPERTY' | 'ADJACENT';

export interface Clue {
  id: string;
  type: ClueType;
  npcId: string;
  text: string;
  /** Target room/spot excluded (EXCLUDE), property required (PROPERTY), or adjacent landmark (ADJACENT) */
  excludedSpotId?: string;
  excludedRoom?: string;
  requiredProperty?: SpotProperty;
  requiredAdjacent?: string;
  isUnreliable?: boolean;
}

export interface NpcDialogueTurn {
  npc: NPCCharacter;
  clues: Clue[];
  chatterBefore: string[];
  chatterAfter: string[];
  /** Full rendered lines shown in the speech bubble */
  spokenLines: string[];
  isForgetful: boolean;
}

export interface RecognitionStatement {
  id: string;
  text: string;
  isFoil: boolean;
  clueId?: string;
  npcId?: string;
}

export interface MysteryPuzzle {
  seed: number;
  delta: number;
  item: MissingItemDef;
  spots: HidingSpot[];
  targetSpot: HidingSpot;
  npcs: NPCCharacter[];
  forgetfulNpcId: string | null;
  clues: Clue[];
  dialogueTurns: NpcDialogueTurn[];
  recognitionStatements: RecognitionStatement[];
}
