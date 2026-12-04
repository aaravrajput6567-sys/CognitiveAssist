export type LaneType = 'safe' | 'road' | 'river' | 'goal';

export type VehicleKind = 'car' | 'van' | 'auto';

export interface MovingObstacle {
  id: string;
  x: number;
  width: number;
  color: string;
  accentColor: string;
  vehicleKind?: VehicleKind;
}

export interface LaneRow {
  row: number;
  type: LaneType;
  dir: 1 | -1;
  /** Speed in grid columns per second */
  speed: number;
  items: MovingObstacle[];
}

export type HopDirection = 'up' | 'down' | 'left' | 'right';

export interface SplashEffect {
  x: number;
  row: number;
  ttl: number;
  kind: 'splash' | 'sparkle' | 'bump';
}

export interface CrossGameState {
  level: number;
  seed: number;
  cols: number;
  lanes: LaneRow[];
  playerX: number;
  playerRow: number;
  startX: number;
  startRow: number;
  targetX: number;
  targetRow: number;
  hopProgress: number; // 1 = landed, 0..1 = mid-hop
  queuedHop: HopDirection | null;
  lastSafeRow: number;
  highestRowInLevel: number;
  score: number;
  hearts: number;
  maxHearts: number;
  correctHops: number;
  totalHops: number;
  reactionLatenciesMs: number[];
  lastHopTimestampMs: number | null;
  invulnerableTimer: number;
  status: 'ready' | 'playing' | 'paused' | 'level_clear' | 'game_over';
  feedbackBanner: string | null;
  effects: SplashEffect[];
  elapsedSeconds: number;
}
