import { TPosition } from 'src/types/global';
import { TBasePikachu, TMoveParams, TPikachuTransform } from 'src/types/pikachu.type';
import { randomSubGroup } from '..';
import { _createRawBoard } from './board.utils';
import { pikachuBoardFormat } from './format.utils';
import { findPathWithoutTarget } from './move.utils';
import { pikachuBoardTransform } from './transform.utils';

/*
 * Stacked boards: some cells hide a second piece under the visible one. The player only ever sees
 * `board`; `under` holds the hidden pieces at the same positions. Invariant kept by every function
 * here: a cell has a hidden piece only while it also has a visible one, so path finding, hints and
 * the "cleared" check can keep looking at `board` alone.
 */

type TBoard = Array<Array<number>>;

type TStackParams = TBasePikachu & { under: TBoard };

function emptyBoard(numberOfRows: number, numberOfColumns: number): TBoard {
  return Array.from({ length: numberOfRows + 2 }, () => Array(numberOfColumns + 2).fill(0));
}

function filledCells(board: TBoard, numberOfRows: number, numberOfColumns: number) {
  const cells: Array<TPosition> = [];
  for (let i = 1; i <= numberOfRows; i++)
    for (let j = 1; j <= numberOfColumns; j++) if (board[i][j] > 0) cells.push([i, j]);
  return cells;
}

function shuffle<T>(items: Array<T>): Array<T> {
  return randomSubGroup(items.length).map((index) => items[index]);
}

/** Hidden layer for a new board: paired pieces on a random `ratio` of the cells. */
export function createUnderBoard(params: {
  numberOfRows: number;
  numberOfColumns: number;
  numTypes: number;
  ratio: number;
  lookalikes?: Array<Array<number>>;
  // The visible layer, so the hidden pieces do not bring in lookalikes of the visible ones.
  topBoard?: TBoard;
}): TBoard {
  const { numberOfRows, numberOfColumns, numTypes, ratio, lookalikes, topBoard } = params;
  const under = emptyBoard(numberOfRows, numberOfColumns);
  const count = Math.floor((numberOfRows * numberOfColumns * ratio) / 2) * 2;
  if (count == 0) return under;

  const cells: Array<TPosition> = [];
  for (let i = 1; i <= numberOfRows; i++)
    for (let j = 1; j <= numberOfColumns; j++) cells.push([i, j]);
  const inUse = topBoard?.flat().filter((value) => value > 0);
  const tiles = _createRawBoard(count, numTypes, undefined, lookalikes, inUse);
  shuffle(cells)
    .slice(0, count)
    .forEach(([i, j], index) => (under[i][j] = tiles[index]));
  return under;
}

/**
 * Runs a board operation (round transform or format) so that each stack moves as one unit. The
 * operations only tell empty cells from filled ones, so running them on a board of stack ids
 * shows where every stack went; both layers are then rebuilt from those ids. Mutates in place.
 */
function moveStacks(params: TStackParams, operate: (ids: TBoard) => void) {
  const { board, under, numberOfRows, numberOfColumns } = params;
  const ids: TBoard = emptyBoard(numberOfRows, numberOfColumns);
  const tops = [0];
  const hidden = [0];
  for (const [i, j] of filledCells(board, numberOfRows, numberOfColumns)) {
    ids[i][j] = tops.length;
    tops.push(board[i][j]);
    hidden.push(under[i][j]);
  }

  operate(ids);

  for (let i = 1; i <= numberOfRows; i++) {
    for (let j = 1; j <= numberOfColumns; j++) {
      board[i][j] = tops[ids[i][j]];
      under[i][j] = hidden[ids[i][j]];
    }
  }
}

/**
 * Removes a matched pair from a stacked board. A matched cell with a hidden piece shows that piece
 * in place; only the cells left empty are handed to the round transform, so a pair that uncovers
 * two hidden pieces leaves the board where it is. Mutates in place.
 */
export function removeStackedPair(
  params: TMoveParams & { under: TBoard },
  type: TPikachuTransform
) {
  const { board, under, moves, numberOfRows, numberOfColumns } = params;
  const holes: Array<TPosition> = [];
  for (const [i, j] of moves) {
    if (under[i][j] > 0) {
      board[i][j] = under[i][j];
      under[i][j] = 0;
    } else holes.push([i, j]);
  }
  if (holes.length == 0) return;

  moveStacks(params, (ids) =>
    pikachuBoardTransform({ board: ids, moves: holes, numberOfRows, numberOfColumns }, type)
  );
}

/** `pikachuBoardFormat` for a stacked board: stacks keep their hidden piece. Mutates in place. */
export function formatStackedBoard(params: TStackParams, type: TPikachuTransform) {
  const { numberOfRows, numberOfColumns } = params;
  moveStacks(params, (ids) =>
    pikachuBoardFormat({ board: ids, numberOfRows, numberOfColumns }, type)
  );
}

/** Moves every hidden piece to its own random empty cell, so no stack is left. Mutates in place. */
function flattenStacks(params: TStackParams) {
  const { board, under, numberOfRows, numberOfColumns } = params;
  const emptyCells: Array<TPosition> = [];
  for (let i = 1; i <= numberOfRows; i++)
    for (let j = 1; j <= numberOfColumns; j++) if (board[i][j] == 0) emptyCells.push([i, j]);
  const targets = shuffle(emptyCells);
  filledCells(under, numberOfRows, numberOfColumns).forEach(([i, j], index) => {
    const [ti, tj] = targets[index];
    board[ti][tj] = under[i][j];
    under[i][j] = 0;
  });
}

/**
 * Reshuffles a stacked board: deals fresh pairs over every visible and hidden slot (the stacks
 * stay where they are) until the visible layer has a move.
 *
 * Pieces surface one by one, so the visible layer may hold a piece whose partner is still hidden;
 * only both layers together always hold an even number of each piece. When fewer than two pieces
 * are visible no deal can help (e.g. the last cell holds two stacked pieces), so the hidden pieces
 * are spread onto empty cells first: hidden pieces never outnumber visible ones, so one visible
 * piece leaves at most one hidden piece and the board always has room for it.
 *
 * The loop ends: with two or more visible pieces there is always a pair that can be joined in two
 * turns (through the empty border), and a random deal makes it a matching pair with a chance
 * above zero.
 */
export function changeStackedBoard(params: {
  currentBoard: TBoard;
  underBoard: TBoard;
  numberOfRows: number;
  numberOfColumns: number;
  numTypes: number;
  numberOfLines: number;
  lookalikes?: Array<Array<number>>;
}) {
  const { currentBoard, underBoard, numberOfRows, numberOfColumns, numTypes, numberOfLines } =
    params;
  const { lookalikes } = params;
  const board = currentBoard.map((row) => row.slice());
  const under = underBoard.map((row) => row.slice());
  if (filledCells(board, numberOfRows, numberOfColumns).length == 0)
    return { board, underBoard: under, path: [] };

  if (filledCells(board, numberOfRows, numberOfColumns).length < 2)
    flattenStacks({ board, under, numberOfRows, numberOfColumns });

  const topCells = filledCells(board, numberOfRows, numberOfColumns);
  const underCells = filledCells(under, numberOfRows, numberOfColumns);
  for (;;) {
    const total = topCells.length + underCells.length;
    const tiles = _createRawBoard(total, numTypes, undefined, lookalikes);
    topCells.forEach(([i, j], index) => (board[i][j] = tiles[index]));
    underCells.forEach(([i, j], index) => (under[i][j] = tiles[topCells.length + index]));
    const path = findPathWithoutTarget({ board, numberOfRows, numberOfColumns, numberOfLines });
    if (path) return { board, underBoard: under, path };
  }
}
