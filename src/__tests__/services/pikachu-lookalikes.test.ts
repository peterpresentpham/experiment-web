import {
  PIKACHU_NUM_TYPES,
  PIKACHU_STACK_RATIO,
  pikachuImageSets,
  pikachuLookalikes,
} from 'src/configs/pikachu.constance';
import PikachuService from 'src/services/pikachu';
import { pickTypeOrder } from 'src/services/pikachu/board.utils';
import { describe, expect, it } from 'vitest';

const lookalikes = pikachuLookalikes['vietnamese-food'];
const size = { numberOfRows: 9, numberOfColumns: 16, numberOfLines: 2 };

// Number of pieces on the boards that share a group with another, different piece.
function clashes(...boards: Array<Array<Array<number>>>) {
  const values = new Set(boards.flat(2));
  return lookalikes.filter((group) => group.filter((value) => values.has(value)).length > 1).length;
}

describe('pikachu lookalikes', () => {
  it.each(pikachuImageSets)('lists each piece of %s in at most one group', (imgType) => {
    const values = pikachuLookalikes[imgType].flat();
    expect(new Set(values).size).toBe(values.length);
    expect(values.every((value) => value >= 1 && value <= PIKACHU_NUM_TYPES)).toBe(true);
  });

  it('keeps every type in the dealing order', () => {
    const order = pickTypeOrder(PIKACHU_NUM_TYPES, lookalikes);
    expect(new Set(order).size).toBe(PIKACHU_NUM_TYPES);
  });

  it('falls back to lookalikes when there are not enough distinct types', () => {
    const order = pickTypeOrder(4, [[1, 2, 3, 4]]);
    expect([...order].sort()).toEqual([0, 1, 2, 3]);
  });

  it('never deals two lookalikes on a new or reshuffled board', () => {
    for (let i = 0; i < 30; i++) {
      const params = { ...size, numTypes: PIKACHU_NUM_TYPES, lookalikes };
      const { board } = PikachuService.createNewBoard(params);
      expect(clashes(board)).toBe(0);
      expect(clashes(PikachuService.changeBoard({ ...params, currentBoard: board }).board)).toBe(0);
    }
  });

  it('never deals lookalikes across the two layers of a stacked board', () => {
    for (let i = 0; i < 30; i++) {
      const params = { ...size, numTypes: PIKACHU_NUM_TYPES, lookalikes };
      const { board } = PikachuService.createNewBoard(params);
      const under = PikachuService.createUnderBoard({
        ...params,
        ratio: PIKACHU_STACK_RATIO,
        topBoard: board,
      });
      expect(clashes(board, under)).toBe(0);
      const next = PikachuService.changeStackedBoard({
        ...params,
        currentBoard: board,
        underBoard: under,
      });
      expect(clashes(next.board, next.underBoard)).toBe(0);
    }
  });
});
