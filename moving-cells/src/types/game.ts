export type CellPhase = 'memorize' | 'move' | 'stop' | 'guess' | 'paused' | 'round_clear';

export interface GridCoord {
  row: number;
  col: number;
}

export interface CellItem {
  id: string;
  isTarget: boolean;
  /** Position trajectory: index 0 is initial slot, index N is final stopped slot */
  trajectory: GridCoord[];
}

export interface LevelSpec {
  level: number;
  cols: number;
  rows: number;
  tileCount: number;
  targetCount: number;
  moveSteps: number;
  memorizeMs: number;
  stepDurationMs: number;
}

export interface PuzzleRound {
  id: string;
  spec: LevelSpec;
  cells: CellItem[];
}

export interface TapOutcome {
  correct: boolean;
  alreadyPicked: boolean;
  pointsAwarded: number;
  feedbackText: string;
}
