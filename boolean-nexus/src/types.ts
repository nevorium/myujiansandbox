export type GameModeId =
  | 'duality-forge'
  | 'algebra-slicer'
  | 'canonical-decoder'
  | 'circuit-architect'
  | 'kmap-matrix'
  | 'boss-rush';

export interface GameProgress {
  xp: number;
  streakBest: number;
  stars: Record<GameModeId, number>; // 0 to 3 stars
  highScores: Record<GameModeId, number>;
  completedCount: Record<GameModeId, number>;
}

export const INITIAL_PROGRESS: GameProgress = {
  xp: 0,
  streakBest: 0,
  stars: {
    'duality-forge': 0,
    'algebra-slicer': 0,
    'canonical-decoder': 0,
    'circuit-architect': 0,
    'kmap-matrix': 0,
    'boss-rush': 0,
  },
  highScores: {
    'duality-forge': 0,
    'algebra-slicer': 0,
    'canonical-decoder': 0,
    'circuit-architect': 0,
    'kmap-matrix': 0,
    'boss-rush': 0,
  },
  completedCount: {
    'duality-forge': 0,
    'algebra-slicer': 0,
    'canonical-decoder': 0,
    'circuit-architect': 0,
    'kmap-matrix': 0,
    'boss-rush': 0,
  },
};
