export type TSnakeDirection = 'up' | 'down' | 'left' | 'right';

/** A cell of the board; `x` grows to the right and `y` downwards, both starting at 0. */
export type TSnakePoint = { x: number; y: number };

export type TSnakeSpeed = 'slow' | 'normal' | 'fast';

/** `solid` walls kill the snake; with `wrap` it comes back in from the opposite side. */
export type TSnakeWallMode = 'solid' | 'wrap';

/** `full` means the snake covers the whole board, which wins the game. */
export type TSnakeOutcome = 'running' | 'dead' | 'full';

export type TSnakeGameState = {
  /** The board is `size` x `size` cells. */
  size: number;
  /** Head first. */
  snake: TSnakePoint[];
  direction: TSnakeDirection;
  /** Turns waiting for the next ticks, oldest first. */
  turns: TSnakeDirection[];
  /** Null once no free cell is left. */
  food: TSnakePoint | null;
  score: number;
  wallMode: TSnakeWallMode;
  outcome: TSnakeOutcome;
};
