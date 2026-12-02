import { pikachuRoundTransformations } from 'src/configs/pikachu.constance';
import PikachuService from 'src/services/pikachu';
import { TPosition } from 'src/types/global';
import { describe, expect, it } from 'vitest';
import { assertValidPath, cloneBoard, filledCells, TBoard, withBorder } from './pikachu-helpers';

const NUM_TYPES = 90;

function countByValue(boards: Array<TBoard>, rows: number, columns: number) {
  const counts = new Map<number, number>();
  for (const board of boards)
    for (const [r, c] of filledCells(board, rows, columns))
      counts.set(board[r][c], (counts.get(board[r][c]) ?? 0) + 1);
  return counts;
}

// A cell may hide a piece only while it shows one.
function expectHiddenUnderVisible(board: TBoard, under: TBoard, rows: number, columns: number) {
  for (const [r, c] of filledCells(under, rows, columns))
    expect(board[r][c], `hidden piece at ${r},${c} is uncovered`).toBeGreaterThan(0);
}

function stacksOf(board: TBoard, under: TBoard, rows: number, columns: number) {
  return filledCells(board, rows, columns)
    .map(([r, c]) => `${board[r][c]}/${under[r][c]}`)
    .sort();
}

describe('pikachu createUnderBoard', () => {
  it('hides pairs under half of the cells, never on the border', () => {
    for (const [rows, columns] of [
      [4, 6],
      [6, 9],
      [9, 16],
    ]) {
      const under = PikachuService.createUnderBoard({
        numberOfRows: rows,
        numberOfColumns: columns,
        numTypes: NUM_TYPES,
        ratio: 0.5,
      });
      expect(under).toHaveLength(rows + 2);
      expect(filledCells(under, rows, columns)).toHaveLength(Math.floor((rows * columns) / 4) * 2);
      expect(under.flat().filter((value) => value > 0)).toHaveLength(
        filledCells(under, rows, columns).length
      );
      for (const count of countByValue([under], rows, columns).values()) expect(count % 2).toBe(0);
    }
  });
});

describe('pikachu removeStackedPair', () => {
  const rows = 3;
  const columns = 2;

  it('shows both hidden pieces and leaves the board in place', () => {
    const board = withBorder([
      [3, 0],
      [1, 0],
      [1, 0],
    ]);
    const under = withBorder([
      [0, 0],
      [5, 0],
      [5, 0],
    ]);
    PikachuService.removeStackedPair(
      {
        board,
        under,
        moves: [
          [2, 1],
          [3, 1],
        ],
        numberOfRows: rows,
        numberOfColumns: columns,
      },
      'fallDown'
    );
    expect(board.slice(1, 4).map((row) => row[1])).toEqual([3, 5, 5]);
    expect(under.flat().every((value) => value == 0)).toBe(true);
  });

  it('clears a cell with nothing hidden like the plain transform does', () => {
    const raw = [
      [3, 0],
      [1, 0],
      [1, 0],
    ];
    const board = withBorder(raw);
    const plain = withBorder(raw);
    const under = withBorder([
      [0, 0],
      [0, 0],
      [0, 0],
    ]);
    const moves: Array<TPosition> = [
      [2, 1],
      [3, 1],
    ];
    PikachuService.removeStackedPair(
      { board, under, moves, numberOfRows: rows, numberOfColumns: columns },
      'fallDown'
    );
    PikachuService.transform(
      { board: plain, moves, numberOfRows: rows, numberOfColumns: columns },
      'fallDown'
    );
    expect(board).toEqual(plain);
  });
});

describe('pikachu formatStackedBoard', () => {
  it('moves every stack as one unit', () => {
    const rows = 4;
    const columns = 4;
    const board = withBorder([
      [1, 0, 2, 0],
      [0, 3, 0, 4],
      [5, 0, 0, 6],
      [0, 7, 8, 0],
    ]);
    const under = withBorder([
      [9, 0, 0, 0],
      [0, 0, 0, 10],
      [0, 0, 0, 0],
      [0, 11, 0, 0],
    ]);
    for (const type of pikachuRoundTransformations) {
      const nextBoard = cloneBoard(board);
      const nextUnder = cloneBoard(under);
      PikachuService.formatStackedBoard(
        { board: nextBoard, under: nextUnder, numberOfRows: rows, numberOfColumns: columns },
        type
      );
      const plain = cloneBoard(board);
      PikachuService.format({ board: plain, numberOfRows: rows, numberOfColumns: columns }, type);

      expect(nextBoard, type).toEqual(plain);
      expect(stacksOf(nextBoard, nextUnder, rows, columns), type).toEqual(
        stacksOf(board, under, rows, columns)
      );
      expectHiddenUnderVisible(nextBoard, nextUnder, rows, columns);
    }
  });
});

describe('pikachu changeStackedBoard', () => {
  const rows = 4;
  const columns = 6;

  it('deals fresh pairs over the same slots and leaves a move', () => {
    const board = withBorder([
      [1, 2, 0, 0, 3, 4],
      [0, 5, 6, 0, 0, 7],
      [8, 0, 0, 9, 0, 0],
      [0, 0, 10, 0, 11, 12],
    ]);
    const under = withBorder([
      [13, 0, 0, 0, 0, 14],
      [0, 0, 15, 0, 0, 0],
      [0, 0, 0, 16, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ]);
    for (let attempt = 0; attempt < 50; attempt++) {
      const result = PikachuService.changeStackedBoard({
        currentBoard: board,
        underBoard: under,
        numberOfRows: rows,
        numberOfColumns: columns,
        numTypes: NUM_TYPES,
        numberOfLines: 2,
      });
      expect(filledCells(result.board, rows, columns)).toEqual(filledCells(board, rows, columns));
      expect(filledCells(result.underBoard, rows, columns)).toEqual(
        filledCells(under, rows, columns)
      );
      for (const count of countByValue([result.board, result.underBoard], rows, columns).values())
        expect(count % 2).toBe(0);
      assertValidPath(result.board, result.path, 2);
    }
  });

  it('spreads a last stack onto the board', () => {
    const board = withBorder([
      [0, 0, 0, 0, 0, 0],
      [0, 0, 4, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ]);
    const under = withBorder([
      [0, 0, 0, 0, 0, 0],
      [0, 0, 4, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ]);
    const result = PikachuService.changeStackedBoard({
      currentBoard: board,
      underBoard: under,
      numberOfRows: rows,
      numberOfColumns: columns,
      numTypes: NUM_TYPES,
      numberOfLines: 2,
    });
    expect(filledCells(result.board, rows, columns)).toHaveLength(2);
    expect(filledCells(result.underBoard, rows, columns)).toHaveLength(0);
    assertValidPath(result.board, result.path, 2);
    // The input boards are not touched.
    expect(under[2][3]).toBe(4);
  });
});

describe('pikachu stacked game', () => {
  it('can always be played to the end, whatever the round transform', () => {
    const rows = 6;
    const columns = 9;
    for (const type of pikachuRoundTransformations) {
      let { board } = PikachuService.createNewBoard({
        numberOfRows: rows,
        numberOfColumns: columns,
        numTypes: NUM_TYPES,
        numberOfLines: 2,
      });
      let under = PikachuService.createUnderBoard({
        numberOfRows: rows,
        numberOfColumns: columns,
        numTypes: NUM_TYPES,
        ratio: 0.5,
      });
      let remaining =
        filledCells(board, rows, columns).length + filledCells(under, rows, columns).length;

      for (let step = 0; remaining > 0; step++) {
        expect(step, type).toBeLessThan(1000);
        const path = PikachuService.findPathWithoutTarget({
          board,
          numberOfRows: rows,
          numberOfColumns: columns,
          numberOfLines: 2,
        });
        if (!path) {
          ({ board, underBoard: under } = PikachuService.changeStackedBoard({
            currentBoard: board,
            underBoard: under,
            numberOfRows: rows,
            numberOfColumns: columns,
            numTypes: NUM_TYPES,
            numberOfLines: 2,
          }));
          continue;
        }
        assertValidPath(board, path, 2);
        PikachuService.removeStackedPair(
          {
            board,
            under,
            moves: [path[0], path[path.length - 1]],
            numberOfRows: rows,
            numberOfColumns: columns,
          },
          type
        );
        const next =
          filledCells(board, rows, columns).length + filledCells(under, rows, columns).length;
        expect(next, type).toBe(remaining - 2);
        remaining = next;
        expectHiddenUnderVisible(board, under, rows, columns);
      }
      expect(filledCells(board, rows, columns), type).toHaveLength(0);
    }
  });
});
