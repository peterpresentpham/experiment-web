import { orientBoardSize } from 'src/services/pikachu/round.utils';
import { COMBO_SECONDS, matchPoints, nextCombo } from 'src/services/pikachu/score.utils';
import { usePikachuStore } from 'src/states/pikachu.state';
import { beforeEach, describe, expect, it } from 'vitest';

describe('pikachu score', () => {
  it('goes on with the combo only within its time', () => {
    expect(nextCombo(0, null, 3)).toBe(1);
    expect(nextCombo(2, 10, 10 + COMBO_SECONDS)).toBe(3);
    expect(nextCombo(2, 10, 11 + COMBO_SECONDS)).toBe(1);
  });

  it('pays more for longer combos, up to a limit', () => {
    expect([1, 2, 5, 9].map(matchPoints)).toEqual([10, 20, 50, 50]);
  });
});

describe('orientBoardSize', () => {
  it('lays the long side along the screen', () => {
    const wide = { numberOfRows: 9, numberOfColumns: 16 };
    const upright = { numberOfRows: 16, numberOfColumns: 9 };
    expect(orientBoardSize(wide, true)).toEqual(upright);
    expect(orientBoardSize(upright, true)).toEqual(upright);
    expect(orientBoardSize(upright, false)).toEqual(wide);
  });
});

describe('pikachu store play', () => {
  const store = () => usePikachuStore.getState();
  beforeEach(() => {
    store().fn.createBoard('newGame', [], [], []);
    usePikachuStore.setState({ bestScore: 25 });
  });

  it('scores matches, keeps the record and starts over with a new game', () => {
    store().fn.recordMatch([1, 1]);
    store().fn.tick();
    store().fn.recordMatch([2, 2]);
    expect(store().play).toMatchObject({ score: 30, combo: 2, elapsed: 1 });
    expect(store().bestScore).toBe(30);
    store().fn.createBoard('newGame', [], [], []);
    expect(store().play).toMatchObject({ score: 0, combo: 0, elapsed: 0 });
    expect(store().bestScore).toBe(30);
  });
});
