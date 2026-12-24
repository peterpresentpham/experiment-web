import { headAt, snakePath } from 'src/services/snake/path.utils';
import { describe, expect, it } from 'vitest';

const SNAKE = [
  { x: 2, y: 0 },
  { x: 1, y: 0 },
  { x: 0, y: 0 },
];

describe('snake path', () => {
  it('glides the head out of the cell behind it', () => {
    expect(headAt(SNAKE, 0)).toEqual({ x: 1, y: 0 });
    expect(headAt(SNAKE, 0.5)).toEqual({ x: 1.5, y: 0 });
    expect(headAt(SNAKE, 1)).toEqual({ x: 2, y: 0 });
  });

  it('is one line through the cells', () => {
    expect(snakePath(SNAKE, null, 1)).toBe('M2.5 0.5L1.5 0.5L0.5 0.5');
  });

  it('breaks where the snake goes through a wall', () => {
    const wrapped = [
      { x: 0, y: 0 },
      { x: 9, y: 0 },
      { x: 8, y: 0 },
    ];
    expect(headAt(wrapped, 0.5)).toEqual({ x: 0, y: 0 });
    expect(snakePath(wrapped, null, 1)).toBe('M0.5 0.5M9.5 0.5L8.5 0.5');
  });
});
