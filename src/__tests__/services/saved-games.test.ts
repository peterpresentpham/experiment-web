import { readSavedGames } from 'src/services/saved-games.utils';
import { describe, expect, it } from 'vitest';

const read = (saved: Record<string, unknown>) =>
  readSavedGames((key) =>
    key in saved ? JSON.stringify({ state: saved[key], version: 1 }) : null
  );

describe('readSavedGames', () => {
  it('finds nothing in an empty browser', () => {
    expect(read({})).toEqual({ inProgress: [], records: {} });
  });

  it('lists unfinished games and records', () => {
    expect(
      read({
        'experiment.caro': { stepsOrder: [1, 2, 3], metadata: { size: 15 } },
        'experiment.pikachu': { board: [[0, 4]], play: { score: 40 }, bestScore: 90 },
        'experiment.sudoku': { status: 'playing', elapsed: 75 },
        'experiment.snake': { bestScores: { 'slow:solid': 3, 'fast:wrap': 12 } },
        'experiment.blocks': { bestScore: 0 },
      })
    ).toEqual({
      inProgress: [
        { id: 'caro', detail: { kind: 'moves', value: 3 } },
        { id: 'pikachu', detail: { kind: 'score', value: 40 } },
        { id: 'sudoku', detail: { kind: 'time', value: 75 } },
      ],
      records: { pikachu: 90, snake: 12 },
    });
  });

  it('leaves out finished games', () => {
    expect(
      read({
        'experiment.caro': { stepsOrder: [1], metadata: { size: 15 }, winState: { winMode: [] } },
        'experiment.pikachu': { board: [[0, 0]], play: { score: 40 } },
        'experiment.sudoku': { status: 'won', elapsed: 75 },
      }).inProgress
    ).toEqual([]);
  });

  it('survives broken data', () => {
    expect(readSavedGames(() => '{oops').inProgress).toEqual([]);
    expect(readSavedGames(() => 'null').records).toEqual({});
    expect(read({ 'experiment.snake': { bestScores: { a: 'x' } } }).records).toEqual({});
  });
});
