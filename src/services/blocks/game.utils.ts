import { BLOCK_KINDS, pieceCells, pieceSize, wallKicks } from 'src/services/blocks/pieces.utils';
import {
  TBlockCell,
  TBlockKind,
  TBlockPiece,
  TBlockRotation,
  TBlocksGameState,
} from 'src/types/blocks.type';

export const BOARD_WIDTH = 10;
export const VISIBLE_HEIGHT = 20;
/** Rows above the visible board, where pieces appear. */
export const HIDDEN_ROWS = 2;
export const BOARD_HEIGHT = VISIBLE_HEIGHT + HIDDEN_ROWS;

export const LOCK_DELAY = 500;
export const MAX_LOCK_RESETS = 15;
const LINES_PER_LEVEL = 10;
const MAX_GRAVITY_LEVEL = 15;
// Points for clearing 0 to 4 lines at once, multiplied by the level.
const LINE_SCORES = [0, 100, 300, 500, 800];
const SOFT_DROP_POINTS = 1;
const HARD_DROP_POINTS = 2;

export function blocksLevel(lines: number) {
  return Math.floor(lines / LINES_PER_LEVEL) + 1;
}

/** Milliseconds a piece takes to fall one row (the guideline gravity curve). */
export function gravityInterval(level: number) {
  const step = Math.min(level, MAX_GRAVITY_LEVEL) - 1;
  return Math.round((0.8 - step * 0.007) ** step * 1000);
}

export function boardCells(piece: TBlockPiece) {
  return pieceCells(piece.kind, piece.rotation).map(({ x, y }) => ({
    x: piece.x + x,
    y: piece.y + y,
  }));
}

export function fits(board: TBlockCell[], piece: TBlockPiece) {
  return boardCells(piece).every(
    ({ x, y }) =>
      x >= 0 && x < BOARD_WIDTH && y >= 0 && y < BOARD_HEIGHT && !board[y * BOARD_WIDTH + x]
  );
}

const lowered = (piece: TBlockPiece, rows = 1): TBlockPiece => ({ ...piece, y: piece.y + rows });

const isGrounded = (board: TBlockCell[], piece: TBlockPiece) => !fits(board, lowered(piece));

/** Where the piece would land if dropped now. */
export function ghostPiece(board: TBlockCell[], piece: TBlockPiece) {
  let ghost = piece;
  while (!isGrounded(board, ghost)) ghost = lowered(ghost);
  return ghost;
}

/**
 * Keeps at least a full bag ahead. A bag holds each kind once in random order, so no kind is ever
 * starved for long.
 */
function refill(queue: TBlockKind[], random: () => number) {
  if (queue.length >= BLOCK_KINDS.length) return queue;
  const bag = [...BLOCK_KINDS];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return [...queue, ...bag];
}

export function spawnPiece(kind: TBlockKind): TBlockPiece {
  const x = Math.floor((BOARD_WIDTH - pieceSize(kind)) / 2);
  // One row above the visible board, so a new piece shows up at once.
  return { kind, rotation: 0, x, y: HIDDEN_ROWS - 1 };
}

/** Puts a new piece in play; the game is over when there is no room for it. */
function enter(game: TBlocksGameState, kind: TBlockKind): TBlocksGameState {
  const piece = spawnPiece(kind);
  return {
    ...game,
    piece,
    gravityTime: 0,
    lockTime: 0,
    lockResets: 0,
    lowestY: piece.y,
    outcome: fits(game.board, piece) ? game.outcome : 'over',
  };
}

function takeNext(game: TBlocksGameState, random: () => number) {
  const [kind, ...rest] = game.queue;
  return enter({ ...game, queue: refill(rest, random) }, kind);
}

export function createBlocksGame(random: () => number): TBlocksGameState {
  const [kind, ...rest] = refill([], random);
  return enter(
    {
      board: new Array<TBlockCell>(BOARD_WIDTH * BOARD_HEIGHT).fill(null),
      piece: spawnPiece(kind),
      queue: refill(rest, random),
      hold: null,
      canHold: true,
      score: 0,
      lines: 0,
      locked: 0,
      gravityTime: 0,
      lockTime: 0,
      lockResets: 0,
      lowestY: 0,
      outcome: 'running',
    },
    kind
  );
}

function clearLines(board: TBlockCell[]) {
  const kept: TBlockCell[][] = [];
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    const row = board.slice(y * BOARD_WIDTH, (y + 1) * BOARD_WIDTH);
    if (!row.every(Boolean)) kept.push(row);
  }
  const cleared = BOARD_HEIGHT - kept.length;
  const empty = new Array<TBlockCell>(cleared * BOARD_WIDTH).fill(null);
  return { board: [...empty, ...kept.flat()], cleared };
}

/** The rows the piece completes once it rests where it would land, as they were before clearing. */
export function fullRowsAfterLock(board: TBlockCell[], piece: TBlockPiece) {
  const landed = new Set(
    boardCells(ghostPiece(board, piece)).map(({ x, y }) => y * BOARD_WIDTH + x)
  );
  return Array.from({ length: BOARD_HEIGHT }, (_, y) => y).filter((y) =>
    Array.from({ length: BOARD_WIDTH }, (_, x) => y * BOARD_WIDTH + x).every(
      (index) => board[index] || landed.has(index)
    )
  );
}

function lockPiece(game: TBlocksGameState, random: () => number): TBlocksGameState {
  const cells = boardCells(game.piece);
  const filled = [...game.board];
  for (const { x, y } of cells) filled[y * BOARD_WIDTH + x] = game.piece.kind;
  const { board, cleared } = clearLines(filled);
  const next: TBlocksGameState = {
    ...game,
    board,
    canHold: true,
    locked: game.locked + 1,
    lines: game.lines + cleared,
    score: game.score + LINE_SCORES[cleared] * blocksLevel(game.lines),
  };
  // A piece that comes to rest entirely above the visible board ends the game.
  if (cells.every(({ y }) => y < HIDDEN_ROWS)) return { ...next, outcome: 'over' };
  return takeNext(next, random);
}

/** Applies a successful move or rotation, restarting the lock delay a limited number of times. */
function place(game: TBlocksGameState, piece: TBlockPiece): TBlocksGameState {
  if (piece.y > game.lowestY)
    return { ...game, piece, lowestY: piece.y, lockTime: 0, lockResets: 0 };
  const wasResting = game.lockTime > 0 || isGrounded(game.board, game.piece);
  if (!wasResting || game.lockResets >= MAX_LOCK_RESETS) return { ...game, piece };
  return { ...game, piece, lockTime: 0, lockResets: game.lockResets + 1 };
}

export function movePiece(game: TBlocksGameState, dx: -1 | 1): TBlocksGameState {
  if (game.outcome !== 'running') return game;
  const piece = { ...game.piece, x: game.piece.x + dx };
  return fits(game.board, piece) ? place(game, piece) : game;
}

/** Turns clockwise (`1`) or counter-clockwise (`-1`), shifting off walls and blocks if needed. */
export function rotatePiece(game: TBlocksGameState, turn: -1 | 1): TBlocksGameState {
  if (game.outcome !== 'running') return game;
  const from = game.piece.rotation;
  const to = ((from + turn + 4) % 4) as TBlockRotation;
  for (const kick of wallKicks(game.piece.kind, from, to)) {
    const piece = {
      ...game.piece,
      rotation: to,
      x: game.piece.x + kick.x,
      y: game.piece.y + kick.y,
    };
    if (fits(game.board, piece)) return place(game, piece);
  }
  return game;
}

export function softDrop(game: TBlocksGameState): TBlocksGameState {
  if (game.outcome !== 'running' || isGrounded(game.board, game.piece)) return game;
  const moved = place(game, lowered(game.piece));
  return { ...moved, gravityTime: 0, score: game.score + SOFT_DROP_POINTS };
}

export function hardDrop(game: TBlocksGameState, random: () => number): TBlocksGameState {
  if (game.outcome !== 'running') return game;
  const piece = ghostPiece(game.board, game.piece);
  const score = game.score + (piece.y - game.piece.y) * HARD_DROP_POINTS;
  return lockPiece({ ...game, piece, score }, random);
}

/** Sets the current piece aside, bringing back the held one or the next in line. */
export function holdPiece(game: TBlocksGameState, random: () => number): TBlocksGameState {
  if (game.outcome !== 'running' || !game.canHold) return game;
  const next = { ...game, hold: game.piece.kind, canHold: false };
  return game.hold ? enter(next, game.hold) : takeNext(next, random);
}

/** Lets `elapsed` milliseconds pass: the piece falls, and locks once it has rested long enough. */
export function advanceBlocks(
  game: TBlocksGameState,
  elapsed: number,
  random: () => number
): TBlocksGameState {
  if (game.outcome !== 'running') return game;
  const interval = gravityInterval(blocksLevel(game.lines));
  let next = { ...game, gravityTime: game.gravityTime + elapsed };
  while (next.gravityTime >= interval && !isGrounded(next.board, next.piece)) {
    next = { ...place(next, lowered(next.piece)), gravityTime: next.gravityTime - interval };
  }
  if (!isGrounded(next.board, next.piece)) return next;
  next = { ...next, gravityTime: 0, lockTime: next.lockTime + elapsed };
  return next.lockTime >= LOCK_DELAY ? lockPiece(next, random) : next;
}
