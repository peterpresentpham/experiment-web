import { neighborOf } from 'src/services/mermaid/neighbor';
import { describe, expect, it } from 'vitest';

describe('neighborOf', () => {
  const box = (id: string, x: number, y: number) => ({ id, x, y, width: 100, height: 40 });
  const boxes = [box('a', 0, 0), box('b', 150, 0), box('c', 300, 10), box('d', 0, 100)];

  it.each([
    ['a', 'right', 'b'],
    ['c', 'left', 'b'],
    ['a', 'down', 'd'],
    ['d', 'up', 'a'],
    ['a', 'left', null],
    ['b', 'down', null],
  ] as const)('%s %s -> %s', (id, nudge, expected) => {
    expect(
      neighborOf(
        boxes.find((item) => item.id === id)!,
        boxes,
        nudge
      )
    ).toBe(expected);
  });
});
