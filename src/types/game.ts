export type ViewId =
  | 'game-arena'
  | 'mission-setup'
  | 'dsa-learning-lab'
  | 'leaderboard-and-records';

export type Difficulty = 'beginner' | 'intermediate' | 'expert';

export type GameStatus =
  | 'in_round'
  | 'round_transition'
  | 'paused'
  | 'victory'
  | 'game_over';

export interface Point {
  x: number; // Virtual pond X: 0..800
  y: number; // Virtual pond Y: 0..500
}

export interface TortoiseEntity {
  id: number;
  pos: Point;
  distanceToHunter: number;
  isMain: boolean;
  isSafe: boolean;
  heapIndex: number;
  variant: 'amber' | 'emerald' | 'teal' | 'shield';
}

export interface HunterEntity {
  pos: Point;
  speed: number;
  threatLevel: 'safe' | 'warning' | 'critical';
}

export interface HeapTelemetry {
  inserts: number;
  extracts: number;
  compares: number;
  swaps: number;
}

export interface RoundStepAudit {
  round: number;
  extractedId: number;
  minDistance: number;
  comparedIds: number[];
  swappedWithId: number;
  timeSpentSec: number;
  pointsEarned: number;
  siftDescription: string;
}

export interface LogEntry {
  id: string;
  time: string;
  message: string;
  type: 'info' | 'success' | 'warn' | 'error' | 'sys';
}

export interface SystemModifiers {
  bloom: boolean;
  audio: boolean;
  heapLogs: boolean;
  speedrunTimer: boolean;
}

export interface AudioSettings {
  master: number; // 0..100
  sfx: number; // 0..100
  ambient: number; // 0..100
  muted: boolean;
}

export interface LevelDefinition {
  levelNumber: number;
  sectorCode: string;
  name: string;
  subtitle: string;
  tortoiseCount: number;
  difficulty: Difficulty;
  hunterPos: Point;
  mainPos: Point;
  hunterAdvanceFactor: number;
  candidateAnchors: Array<{ x: number; y: number; variant: 'emerald' | 'teal' }>;
}

export interface MissionConfig {
  levelNumber: number; // 1..6
  tortoiseCount: number; // 2..10
  difficulty: Difficulty;
  modifiers: SystemModifiers;
}

export interface GameResultsSummary {
  id: string;
  levelNumber: number;
  levelName: string;
  sectorCode: string;
  status: 'victory' | 'game_over';
  finalScore: number;
  baseDefenseScore: number;
  noHintBonus: number;
  speedMultiplierBonus: number;
  roundsCompleted: number;
  totalRounds: number;
  livesRemaining: number;
  maxLives: number;
  difficulty: Difficulty;
  tortoiseCount: number;
  telemetry: HeapTelemetry;
  accuracyPct: number;
  algorithmicRank: 'S+ Grandmaster' | 'A+ Elite Algorist' | 'B+ Pond Scholar' | 'C Apprentice';
  efficiencyPct: number;
  hunterInterceptLeftPct: number;
  auditLog: RoundStepAudit[];
  finalHeapDistances: number[];
  elapsedSeconds: number;
  timestamp: number;
  reason?: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  difficulty: Difficulty;
  tortoiseCount: number;
  accuracyPct: number;
  isUser?: boolean;
  isLatestRun?: boolean;
  timestamp: number;
}

export interface HeapStepFrame {
  stepNumber: number;
  stageLabel: string;
  operation: 'INSERT' | 'EXTRACT_MIN' | 'PEEK' | 'HEAPIFY' | 'IDLE';
  nodes: Array<{ id: number; distance: number }>;
  activeIndices: number[];
  compareIndices: number[];
  swapIndices: number[];
  highlightCodeLine: number;
  explanation: string;
  badgeText: string;
}

export const SPRITE_ASSETS = {
  mainAmber: '/src/assets/images/tortoise_main_amber_1795864703190.jpg',
  emeraldSwimmer: '/src/assets/images/tortoise_emerald_swimmer_1795864703297.jpg',
  cyberTeal: '/src/assets/images/tortoise_cyber_teal_1795864703756.jpg',
  shieldBlue: '/src/assets/images/tortoise_shield_blue_1795864703250.jpg',
  hunterAvatar: '/src/assets/images/hunter_predator_avatar_1795864704794.jpg',
} as const;
