import {
  createSnakeGame,
  spawnFood,
  stepSnake,
  swipeDirection,
  tickInterval,
  turnSnake,
} from 'src/services/snake/game.utils';
import { TSnakeGameState } from 'src/types/snake.type';
import { describe, expect, it } from 'vitest';

const random = () => 0;

function game(overrides: Partial<TSnakeGameState> = {}): TSnakeGameState {
  return { ...createSnakeGame({ wallMode: 'solid', random, size: 10 }), ...overrides };
}

describe('createSnakeGame', () => {
  it('starts with three segments heading right and food off the body', () => {
    const state = game();
    expect(state.snake).toEqual([
      { x: 5, y: 5 },
      { x: 4, y: 5 },
      { x: 3, y: 5 },
    ]);
    expect(state.direction).toBe('right');
    expect(state.food).toEqual({ x: 0, y: 0 });
  });
});

describe('turnSnake', () => {
  it('ignores reversing and repeating the heading', () => {
    const state = game();
    expect(turnSnake(state, 'left')).toBe(state);
    expect(turnSnake(state, 'right')).toBe(state);
  });

  it('queues at most two turns, each checked against the previous one', () => {
    const state = turnSnake(turnSnake(game(), 'up'), 'left');
    expect(state.turns).toEqual(['up', 'left']);
    expect(turnSnake(state, 'down')).toBe(state);
    const reversed = turnSnake(game(), 'up');
    expect(turnSnake(reversed, 'down')).toBe(reversed);
  });

  it('applies one queued turn per tick', () => {
    const first = stepSnake(turnSnake(turnSnake(game(), 'up'), 'left'), random);
    expect(first.snake[0]).toEqual({ x: 5, y: 4 });
    expect(stepSnake(first, random).snake[0]).toEqual({ x: 4, y: 4 });
  });
});

describe('stepSnake', () => {
  it('moves without growing', () => {
    const next = stepSnake(game(), random);
    expect(next.snake).toEqual([
      { x: 6, y: 5 },
      { x: 5, y: 5 },
      { x: 4, y: 5 },
    ]);
  });

  it('grows, scores and respawns the food', () => {
    const next = stepSnake(game({ food: { x: 6, y: 5 } }), random);
    expect(next.snake).toHaveLength(4);
    expect(next.score).toBe(1);
    expect(next.food).toEqual({ x: 0, y: 0 });
  });

  it('dies on a solid wall', () => {
    const next = stepSnake(game({ snake: [{ x: 9, y: 5 }] }), random);
    expect(next.outcome).toBe('dead');
    expect(stepSnake(next, random)).toBe(next);
  });

  it('wraps around to the opposite side', () => {
    const next = stepSnake(game({ wallMode: 'wrap', snake: [{ x: 9, y: 5 }] }), random);
    expect(next.snake[0]).toEqual({ x: 0, y: 5 });
    const up = stepSnake(
      game({ wallMode: 'wrap', direction: 'up', snake: [{ x: 3, y: 0 }] }),
      random
    );
    expect(up.snake[0]).toEqual({ x: 3, y: 9 });
  });

  // A square of four cells with the head about to move up onto the tail.
  const loop = [
    { x: 1, y: 2 },
    { x: 2, y: 2 },
    { x: 2, y: 1 },
    { x: 1, y: 1 },
  ];

  it('may move into the cell the tail is leaving', () => {
    const next = stepSnake(game({ snake: loop, direction: 'up' }), random);
    expect(next.outcome).toBe('running');
    expect(next.snake[0]).toEqual({ x: 1, y: 1 });
  });

  it('dies when it runs into its body', () => {
    const snake = [...loop, { x: 0, y: 1 }];
    expect(stepSnake(game({ snake, direction: 'up' }), random).outcome).toBe('dead');
  });

  it('wins when the board is full', () => {
    const state = game({
      size: 2,
      snake: [
        { x: 0, y: 1 },
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
      food: { x: 1, y: 1 },
    });
    const next = stepSnake(state, random);
    expect(next.outcome).toBe('full');
    expect(next.food).toBeNull();
  });
});

describe('spawnFood', () => {
  it('only picks free cells', () => {
    const snake = [{ x: 0, y: 0 }];
    expect(spawnFood(snake, 2, () => 0)).toEqual({ x: 1, y: 0 });
    expect(spawnFood(snake, 2, () => 0.999)).toEqual({ x: 1, y: 1 });
  });
});

describe('tickInterval', () => {
  it('speeds up with the score down to a floor', () => {
    expect(tickInterval('normal', 5)).toBeLessThan(tickInterval('normal', 0));
    expect(tickInterval('normal', 1000)).toBe(90);
    expect(tickInterval('fast', 0)).toBeLessThan(tickInterval('slow', 0));
  });
});

describe('swipeDirection', () => {
  it('follows the longer axis once past the threshold', () => {
    expect(swipeDirection(5, -5, 24)).toBeNull();
    expect(swipeDirection(40, 10, 24)).toBe('right');
    expect(swipeDirection(-10, -40, 24)).toBe('up');
  });
});
