import { TSnakePoint } from 'src/types/snake.type';

const isNeighbour = (a: TSnakePoint, b: TSnakePoint) =>
  Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;

const between = (from: TSnakePoint, to: TSnakePoint, t: number): TSnakePoint => ({
  x: from.x + (to.x - from.x) * t,
  y: from.y + (to.y - from.y) * t,
});

/** Where the head is drawn when `t` (0 to 1) of the current tick has passed. */
export function headAt(snake: TSnakePoint[], t: number): TSnakePoint {
  // Coming out of the opposite wall there is no way to glide along.
  return snake.length > 1 && isNeighbour(snake[1], snake[0])
    ? between(snake[1], snake[0], t)
    : snake[0];
}

/**
 * The snake as one SVG path through the middle of its cells, broken where it crosses a wall. The
 * head grows out of the cell behind it while the tail leaves `previousTail`, so the body glides
 * instead of jumping a cell per tick.
 */
export function snakePath(snake: TSnakePoint[], previousTail: TSnakePoint | null, t: number) {
  const tail = snake[snake.length - 1];
  const points = [headAt(snake, t), ...snake.slice(1)];
  if (previousTail && isNeighbour(previousTail, tail)) points.push(between(previousTail, tail, t));
  return points
    .map((point, index) => {
      const isJoined =
        index > 0 &&
        Math.abs(point.x - points[index - 1].x) + Math.abs(point.y - points[index - 1].y) <= 1;
      return `${isJoined ? 'L' : 'M'}${point.x + 0.5} ${point.y + 0.5}`;
    })
    .join('');
}
