export type TBlockKind = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export type TBlockCell = TBlockKind | null;

/** Quarter turns clockwise from the spawn orientation. */
export type TBlockRotation = 0 | 1 | 2 | 3;

/** `x` and `y` place the top-left corner of the piece's square on the board. */
export type TBlockPiece = { kind: TBlockKind; rotation: TBlockRotation; x: number; y: number };

export type TBlockPoint = { x: number; y: number };

export type TBlocksOutcome = 'running' | 'over';

export type TBlocksGameState = {
  /** Locked cells in row-major order, including the hidden rows above the visible board. */
  board: TBlockCell[];
  piece: TBlockPiece;
  /** The pieces to come, next first. */
  queue: TBlockKind[];
  hold: TBlockKind | null;
  /** False after holding, until the current piece locks. */
  canHold: boolean;
  score: number;
  lines: number;
  /** How many pieces have been locked. */
  locked: number;
  /** Milliseconds collected towards the next fall. */
  gravityTime: number;
  /** Milliseconds the piece has rested on something. */
  lockTime: number;
  /** Moves that have restarted the lock delay since the piece last reached a lower row. */
  lockResets: number;
  lowestY: number;
  outcome: TBlocksOutcome;
};
