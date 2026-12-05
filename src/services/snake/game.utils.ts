import {
  TSnakeDirection,
  TSnakeGameState,
  TSnakePoint,
  TSnakeSpeed,
  TSnakeWallMode,
} from 'src/types/snake.type';

export const SNAKE_BOARD_SIZE = 20;
const START_LENGTH = 3;
const MAX_QUEUED_TURNS = 2;

const VECTORS: Record<TSnakeDirection, TSnakePoint> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES: Record<TSnakeDirection, TSnakeDirection> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

// Milliseconds per tick: `start` at score 0, never faster than `min`.
const SPEEDS: Record<TSnakeSpeed, { start: number; min: number }> = {
  slow: { start: 200, min: 130 },
  normal: { start: 140, min: 90 },
  fast: { start: 100, min: 60 },
};
const SPEED_UP_PER_POINT = 2;

export function tickInterval(speed: TSnakeSpeed, score: number) {
  const { start, min } = SPEEDS[speed];
  return Math.max(min, start - score * SPEED_UP_PER_POINT);
}

export function isOpposite(a: TSnakeDirection, b: TSnakeDirection) {
  return OPPOSITES[a] === b;
}

const isSamePoint = (a: TSnakePoint, b: TSnakePoint) => a.x === b.x && a.y === b.y;

/** Picks a free cell with `random` (in [0, 1)); null when the snake covers the board. */
export function spawnFood(
  snake: TSnakePoint[],
  size: number,
  random: () => number
): TSnakePoint | null {
  const taken = new Set(snake.map(({ x, y }) => y * size + x));
  const free: number[] = [];
  for (let cell = 0; cell < size * size; cell++) if (!taken.has(cell)) free.push(cell);
  if (free.length === 0) return null;
  const cell = free[Math.floor(random() * free.length)];
  return { x: cell % size, y: Math.floor(cell / size) };
}

export function createSnakeGame(options: {
  wallMode: TSnakeWallMode;
  random: () => number;
  size?: number;
}): TSnakeGameState {
  const { wallMode, random, size = SNAKE_BOARD_SIZE } = options;
  const middle = Math.floor(size / 2);
  const snake = Array.from({ length: START_LENGTH }, (_, index) => ({
    x: middle - index,
    y: middle,
  }));
  return {
    size,
    snake,
    direction: 'right',
    turns: [],
    food: spawnFood(snake, size, random),
    score: 0,
    wallMode,
    outcome: 'running',
  };
}

/**
 * Queues a turn, one per tick, so two quick key presses cannot fold the snake into itself.
 * Reversing, repeating the heading and overflowing the queue are ignored.
 */
export function turnSnake(game: TSnakeGameState, direction: TSnakeDirection): TSnakeGameState {
  if (game.outcome !== 'running' || game.turns.length >= MAX_QUEUED_TURNS) return game;
  const heading = game.turns[game.turns.length - 1] ?? game.direction;
  if (direction === heading || isOpposite(direction, heading)) return game;
  return { ...game, turns: [...game.turns, direction] };
}

/** Advances the game by one tick. */
export function stepSnake(game: TSnakeGameState, random: () => number): TSnakeGameState {
  if (game.outcome !== 'running') return game;
  const { size, wallMode, food } = game;
  const [next, ...turns] = game.turns;
  const direction = next ?? game.direction;
  const vector = VECTORS[direction];
  let head = { x: game.snake[0].x + vector.x, y: game.snake[0].y + vector.y };

  if (wallMode === 'wrap') head = { x: (head.x + size) % size, y: (head.y + size) % size };
  else if (head.x < 0 || head.y < 0 || head.x >= size || head.y >= size)
    return { ...game, direction, turns, outcome: 'dead' };

  const isEating = food !== null && isSamePoint(head, food);
  // Unless the snake grows, the tail leaves its cell on this tick, so the head may move into it.
  const body = isEating ? game.snake : game.snake.slice(0, -1);
  if (body.some((point) => isSamePoint(point, head)))
    return { ...game, direction, turns, outcome: 'dead' };

  const snake = [head, ...body];
  if (!isEating) return { ...game, snake, direction, turns };

  const nextFood = spawnFood(snake, size, random);
  return {
    ...game,
    snake,
    direction,
    turns,
    food: nextFood,
    score: game.score + 1,
    outcome: nextFood ? 'running' : 'full',
  };
}

/** The direction of a drag, or null while it is shorter than `threshold`. */
export function swipeDirection(dx: number, dy: number, threshold: number): TSnakeDirection | null {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < threshold) return null;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}
