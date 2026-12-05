import { TPikachuNewBoard } from 'src/types/pikachu.type';
import { randomSubGroup } from '..';
import { findPathWithoutTarget } from './move.utils';
import { hasPieces } from './round.utils';

// At least one type, and never more types than exist or than there are pairs to fill.
function clampNumTypes(value: number, halfCells: number, numTypes: number) {
  return Math.max(1, Math.min(value, numTypes, halfCells));
}

function __refineNumTypes(halfCells: number, maxNumTypes: number, percent: number) {
  return clampNumTypes(Math.floor(halfCells * percent), halfCells, maxNumTypes);
}

export function _refineNumTypes(halfCells: number, numTypes: number) {
  if (halfCells >= 2 * numTypes) return numTypes;
  if (halfCells <= 25) {
    const random = Math.random();
    return clampNumTypes(random < 0.2 ? halfCells - 1 : halfCells, halfCells, numTypes);
  } else if (halfCells <= 50) {
    const random = 0.85 + 0.15 * Math.random();
    return __refineNumTypes(halfCells, numTypes, random);
  } else return __refineNumTypes(halfCells, numTypes, 0.5);
}

/**
 * The order in which types (0-based) are dealt: random, except that a type looking like an earlier
 * one goes to the back, so it is only used when there are not enough distinct types. Values in
 * `inUse` are already on the board: they stay in front and push their lookalikes back.
 */
export function pickTypeOrder(
  numTypes: number,
  lookalikes: Array<Array<number>> = [],
  inUse: Array<number> = []
) {
  const order = randomSubGroup(numTypes);
  if (lookalikes.length == 0) return order;

  const groupOf = new Map<number, number>();
  lookalikes.forEach((group, index) => group.forEach((value) => groupOf.set(value - 1, index)));
  const onBoard = new Set(inUse.map((value) => value - 1));
  const takenGroups = new Set(Array.from(onBoard, (type) => groupOf.get(type)));

  const distinct: Array<number> = [];
  const similar: Array<number> = [];
  for (const type of order) {
    const group = groupOf.get(type);
    if (onBoard.has(type) || group === undefined || !takenGroups.has(group)) {
      distinct.push(type);
      takenGroups.add(group);
    } else similar.push(type);
  }
  return [...distinct, ...similar];
}

export function _createRawBoard(
  totalCells: number,
  numTypes: number,
  percent?: number,
  lookalikes?: Array<Array<number>>,
  inUse?: Array<number>
) {
  if (totalCells % 2 !== 0)
    throw new Error('Total number of cells must be even for matching pairs.');

  const tileIds: Array<number> = [];
  const halfCells = totalCells / 2;
  const refinedNumTypes = percent
    ? __refineNumTypes(halfCells, numTypes, percent)
    : _refineNumTypes(halfCells, numTypes);

  const _arr = pickTypeOrder(numTypes, lookalikes, inUse);
  for (let i = 0; i < halfCells; i++) {
    const id = i % refinedNumTypes;
    tileIds.push(_arr[id] + 1);
  }

  const pairedTiles = [...tileIds, ...tileIds];
  for (let i = pairedTiles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairedTiles[i], pairedTiles[j]] = [pairedTiles[j], pairedTiles[i]];
  }
  return pairedTiles;
}

function createBoard(params: TPikachuNewBoard): Array<Array<number>> {
  const { numberOfRows: rows, numberOfColumns: cols, numTypes, lookalikes } = params;
  const pairedTiles = _createRawBoard(rows * cols, numTypes, undefined, lookalikes);

  const board: Array<Array<number>> = [];
  for (let r = 0; r < rows; r++) {
    const row = pairedTiles.slice(r * cols, (r + 1) * cols);
    board.push(row);
  }
  return board;
}

function _createNewPikachuBoard(params: TPikachuNewBoard) {
  const { numberOfRows, numberOfColumns } = params;
  const rawBoard = createBoard(params);
  const board: Array<Array<number>> = [];
  board.push(Array(numberOfColumns + 2).fill(0));
  rawBoard.forEach((row) => {
    board.push([0, ...row, 0]);
  });
  board.push(Array(numberOfColumns + 2).fill(0));
  return board;
}

export function createNewPikachuBoard(params: TPikachuNewBoard & { numberOfLines: number }) {
  const { numberOfRows, numberOfColumns, numberOfLines } = params;
  let board = _createNewPikachuBoard(params);
  let path = findPathWithoutTarget({ numberOfRows, numberOfColumns, board, numberOfLines });
  while (!path) {
    board = _createNewPikachuBoard(params);
    path = findPathWithoutTarget({ numberOfRows, numberOfColumns, board, numberOfLines });
  }
  return { board, path };
}

function _changePikachuBoard(params: TPikachuNewBoard & { currentBoard: Array<Array<number>> }) {
  const { numberOfRows, numberOfColumns, numTypes, lookalikes, currentBoard } = params;
  let totalCells = 0;
  const values: { [key: number]: number } = {};
  for (let i = 1; i <= numberOfRows; i++) {
    for (let j = 1; j <= numberOfColumns; j++) {
      const _value = currentBoard[i][j];
      if (_value > 0) {
        totalCells++;
        if (values[_value]) values[_value] = values[_value] + 1;
        else values[_value] = 1;
      }
    }
  }
  let totalFourCells = 0;
  for (const value of Object.values(values)) {
    if (value == 4) totalFourCells++;
  }
  const percent = 1 - (2 * totalFourCells) / totalCells;
  const pairedTiles = _createRawBoard(totalCells, numTypes, percent, lookalikes);
  const rawBoard: Array<Array<number>> = [];
  let index = 0;
  for (let i = 0; i < numberOfRows; i++) {
    rawBoard.push([]);
    for (let j = 0; j < numberOfColumns; j++) {
      if (currentBoard[i + 1][j + 1] > 0) rawBoard[i].push(pairedTiles[index++]);
      else rawBoard[i].push(0);
    }
  }
  const board: Array<Array<number>> = [];
  board.push(Array(numberOfColumns + 2).fill(0));
  rawBoard.forEach((row) => {
    board.push([0, ...row, 0]);
  });
  board.push(Array(numberOfColumns + 2).fill(0));
  return board;
}

export function changePikachuBoard(
  params: TPikachuNewBoard & { currentBoard: Array<Array<number>>; numberOfLines: number }
) {
  const { currentBoard, numberOfRows, numberOfColumns, numberOfLines } = params;
  // Nothing to shuffle: retrying would loop forever because an empty board never has a path.
  if (!hasPieces(currentBoard)) return { board: currentBoard.map((row) => row.slice()), path: [] };
  let board = _changePikachuBoard(params);
  let path = findPathWithoutTarget({ numberOfRows, numberOfColumns, board, numberOfLines });
  while (!path) {
    board = _changePikachuBoard(params);
    path = findPathWithoutTarget({ numberOfRows, numberOfColumns, board, numberOfLines });
  }
  return { board, path };
}
