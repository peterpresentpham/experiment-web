import type { TTurn } from 'src/types/caro.type';

/**
 * The board after the first `count` moves of a game. Players always alternate, so whose move each
 * one was follows from the last: this also holds where a move was played over an earlier one.
 */
export function replaySteps(stepsOrder: Array<number>, lastTurn: TTurn, count: number) {
  const steps: { [location: number]: TTurn } = {};
  stepsOrder.slice(0, count).forEach((location, index) => {
    const isLastPlayer = (stepsOrder.length - 1 - index) % 2 == 0;
    steps[location] = (isLastPlayer ? lastTurn : 1 - lastTurn) as TTurn;
  });
  return steps;
}

/** Column letter of the board notation: a, b, c, ... */
export const columnName = (column: number) => String.fromCharCode(97 + column);

/** Marks that help the eye find its place on a large board, as on a go board. */
export function isStarPoint(location: number, boardSize: number) {
  if (boardSize < 15) return false;
  const lines = [3, boardSize - 4];
  if (boardSize % 2 == 1) lines.push((boardSize - 1) / 2);
  return lines.includes(Math.floor(location / boardSize)) && lines.includes(location % boardSize);
}
