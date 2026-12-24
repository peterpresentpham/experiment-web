import {
  advanceBlocks,
  BOARD_HEIGHT,
  BOARD_WIDTH,
  boardCells,
  createBlocksGame,
  fits,
  fullRowsAfterLock,
  ghostPiece,
  gravityInterval,
  hardDrop,
  holdPiece,
  LOCK_DELAY,
  MAX_LOCK_RESETS,
  movePiece,
  rotatePiece,
  softDrop,
  spawnPiece,
} from 'src/services/blocks/game.utils';
import { BLOCK_KINDS, pieceCells } from 'src/services/blocks/pieces.utils';
import { TBlockCell, TBlockPiece, TBlocksGameState } from 'src/types/blocks.type';
import { describe, expect, it } from 'vitest';

const random = () => 0.5;

const emptyBoard = () => new Array<TBlockCell>(BOARD_WIDTH * BOARD_HEIGHT).fill(null);

/** A board whose bottom row is full except for the given columns. */
function boardWithGap(columns: number[], rows = 1) {
  const board = emptyBoard();
  for (let y = BOARD_HEIGHT - rows; y < BOARD_HEIGHT; y++)
    for (let x = 0; x < BOARD_WIDTH; x++)
      if (!columns.includes(x)) board[y * BOARD_WIDTH + x] = 'J';
  return board;
}

function game(piece: TBlockPiece, overrides: Partial<TBlocksGameState> = {}): TBlocksGameState {
  return { ...createBlocksGame(random), piece, lowestY: piece.y, ...overrides };
}

const floorY = (piece: TBlockPiece) => ghostPiece(emptyBoard(), piece).y;
const resting = (piece: TBlockPiece) => ({ ...piece, y: floorY(piece) });

describe('pieces', () => {
  it('keeps four distinct cells in every orientation', () => {
    for (const kind of BLOCK_KINDS)
      for (const rotation of [0, 1, 2, 3] as const)
        expect(new Set(pieceCells(kind, rotation).map(({ x, y }) => `${x}:${y}`)).size).toBe(4);
  });
});

describe('createBlocksGame', () => {
  it('deals every kind once in the first seven pieces', () => {
    const state = createBlocksGame(Math.random);
    const first = [state.piece.kind, ...state.queue.slice(0, 6)];
    expect([...first].sort()).toEqual([...BLOCK_KINDS].sort());
    expect(state.queue.length).toBeGreaterThanOrEqual(7);
  });
});

describe('moving and rotating', () => {
  it('stops at the walls', () => {
    let state = game(spawnPiece('O'));
    for (let i = 0; i < 10; i++) state = movePiece(state, -1);
    expect(state.piece.x).toBe(0);
    expect(movePiece(state, -1)).toBe(state);
  });

  it('returns to the start after four turns', () => {
    let state = game({ ...spawnPiece('T'), y: 5 });
    for (let i = 0; i < 4; i++) state = rotatePiece(state, 1);
    expect(state.piece).toEqual({ ...spawnPiece('T'), y: 5 });
  });

  it('kicks off a wall when there is no room to turn', () => {
    // A vertical I against the left wall.
    const state = game({ kind: 'I', rotation: 1, x: -2, y: 5 });
    expect(fits(state.board, state.piece)).toBe(true);
    const turned = rotatePiece(state, 1);
    expect(turned.piece.rotation).toBe(2);
    expect(boardCells(turned.piece).every(({ x }) => x >= 0)).toBe(true);
  });

  it('stays put when no kick fits', () => {
    const board = emptyBoard().fill('J');
    const piece: TBlockPiece = { ...spawnPiece('T'), y: 5 };
    for (const { x, y } of boardCells(piece)) board[y * BOARD_WIDTH + x] = null;
    const state = game(piece, { board });
    expect(rotatePiece(state, 1)).toBe(state);
  });
});

describe('dropping', () => {
  it('scores soft drops by the row', () => {
    const next = softDrop(game(spawnPiece('T')));
    expect(next.piece.y).toBe(spawnPiece('T').y + 1);
    expect(next.score).toBe(1);
  });

  it('hard drops, locks, scores and brings the next piece', () => {
    const state = game(spawnPiece('O'));
    const next = hardDrop(state, random);
    expect(next.score).toBe((floorY(state.piece) - state.piece.y) * 2);
    expect(next.board.filter(Boolean)).toHaveLength(4);
    expect(next.locked).toBe(1);
    expect(next.piece.kind).toBe(state.queue[0]);
  });

  it('clears full rows and scores them', () => {
    // A vertical I fills the one column left open in the four bottom rows.
    const piece: TBlockPiece = { kind: 'I', rotation: 1, x: -2, y: 0 };
    const next = hardDrop(game(piece, { board: boardWithGap([0], 4) }), random);
    expect(next.lines).toBe(4);
    expect(next.board.filter(Boolean)).toHaveLength(0);
    expect(next.score).toBe(800 + (floorY(piece) - piece.y) * 2);
  });

  it('moves the rows above a cleared one down', () => {
    const piece: TBlockPiece = { kind: 'I', rotation: 1, x: -2, y: 0 };
    const next = hardDrop(game(piece, { board: boardWithGap([0]) }), random);
    expect(next.lines).toBe(1);
    expect(next.board.filter(Boolean)).toHaveLength(3);
    expect(next.board[(BOARD_HEIGHT - 1) * BOARD_WIDTH]).toBe('I');
  });
});

describe('advanceBlocks', () => {
  it('lets the piece fall one row per interval', () => {
    const state = game(spawnPiece('T'));
    const early = advanceBlocks(state, gravityInterval(1) - 1, random);
    expect(early.piece.y).toBe(state.piece.y);
    expect(advanceBlocks(early, 1, random).piece.y).toBe(state.piece.y + 1);
  });

  it('locks only after the lock delay', () => {
    const state = game(resting(spawnPiece('O')));
    const waiting = advanceBlocks(state, LOCK_DELAY - 1, random);
    expect(waiting.locked).toBe(0);
    expect(advanceBlocks(waiting, 1, random).locked).toBe(1);
  });

  it('restarts the lock delay on a move, but only so many times', () => {
    let state = game(resting(spawnPiece('O')));
    for (let i = 0; i < MAX_LOCK_RESETS; i++) {
      state = advanceBlocks(state, LOCK_DELAY - 1, random);
      state = movePiece(state, i % 2 ? 1 : -1);
      expect(state.lockTime).toBe(0);
    }
    state = advanceBlocks(state, LOCK_DELAY - 1, random);
    state = movePiece(state, 1);
    expect(advanceBlocks(state, 1, random).locked).toBe(1);
  });

  it('speeds up with the level', () => {
    expect(gravityInterval(1)).toBe(1000);
    expect(gravityInterval(5)).toBeLessThan(gravityInterval(2));
    expect(gravityInterval(99)).toBe(gravityInterval(15));
  });
});

describe('holdPiece', () => {
  it('sets the piece aside once per fall and swaps it back later', () => {
    const state = game(spawnPiece('T'));
    const held = holdPiece(state, random);
    expect(held.hold).toBe('T');
    expect(held.piece.kind).toBe(state.queue[0]);
    expect(holdPiece(held, random)).toBe(held);
    const swapped = holdPiece(hardDrop(held, random), random);
    expect(swapped.piece.kind).toBe('T');
  });
});

describe('game over', () => {
  it('ends when the next piece has no room', () => {
    // Everything under the spawn area is taken, leaving no full row.
    const board = emptyBoard();
    for (let y = 3; y < BOARD_HEIGHT; y++)
      for (let x = 1; x < BOARD_WIDTH; x++) board[y * BOARD_WIDTH + x] = 'J';
    const next = hardDrop(game(spawnPiece('O'), { board }), random);
    expect(next.outcome).toBe('over');
    expect(movePiece(next, 1)).toBe(next);
  });
});

describe('fullRowsAfterLock', () => {
  it('names the rows the landing piece completes, and none when it leaves a gap', () => {
    const piece = spawnPiece('I');
    const columns = boardCells(piece).map(({ x }) => x);
    expect(fullRowsAfterLock(boardWithGap(columns), piece)).toEqual([BOARD_HEIGHT - 1]);
    expect(fullRowsAfterLock(boardWithGap([...columns, 0]), piece)).toEqual([]);
  });
});
