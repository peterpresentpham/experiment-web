import { TBlockKind, TBlockPoint, TBlockRotation } from 'src/types/blocks.type';

export const BLOCK_KINDS: TBlockKind[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

// Spawn orientations, each in the square it rotates within.
const SHAPES: Record<TBlockKind, string[]> = {
  I: ['....', '####', '....', '....'],
  O: ['##', '##'],
  T: ['.#.', '###', '...'],
  S: ['.##', '##.', '...'],
  Z: ['##.', '.##', '...'],
  J: ['#..', '###', '...'],
  L: ['..#', '###', '...'],
};

function toCells(shape: string[]) {
  return shape.flatMap((row, y) => [...row].flatMap((mark, x) => (mark === '#' ? [{ x, y }] : [])));
}

function buildRotations(kind: TBlockKind) {
  const size = SHAPES[kind].length;
  const rotations = [toCells(SHAPES[kind])];
  for (let turn = 1; turn < 4; turn++)
    rotations.push(rotations[turn - 1].map(({ x, y }) => ({ x: size - 1 - y, y: x })));
  return rotations;
}

const ROTATIONS = Object.fromEntries(
  BLOCK_KINDS.map((kind) => [kind, buildRotations(kind)])
) as Record<TBlockKind, TBlockPoint[][]>;

/** The four cells of a piece, relative to the corner of its square. */
export function pieceCells(kind: TBlockKind, rotation: TBlockRotation) {
  return ROTATIONS[kind][rotation];
}

export function pieceSize(kind: TBlockKind) {
  return SHAPES[kind].length;
}

// Super Rotation System wall kicks as published, with `y` pointing up; keys are `from>to`.
type TKickTable = Record<string, Array<[number, number]>>;

const COMMON_KICKS: TKickTable = {
  '0>1': [
    [0, 0],
    [-1, 0],
    [-1, 1],
    [0, -2],
    [-1, -2],
  ],
  '1>0': [
    [0, 0],
    [1, 0],
    [1, -1],
    [0, 2],
    [1, 2],
  ],
  '1>2': [
    [0, 0],
    [1, 0],
    [1, -1],
    [0, 2],
    [1, 2],
  ],
  '2>1': [
    [0, 0],
    [-1, 0],
    [-1, 1],
    [0, -2],
    [-1, -2],
  ],
  '2>3': [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, -2],
    [1, -2],
  ],
  '3>2': [
    [0, 0],
    [-1, 0],
    [-1, -1],
    [0, 2],
    [-1, 2],
  ],
  '3>0': [
    [0, 0],
    [-1, 0],
    [-1, -1],
    [0, 2],
    [-1, 2],
  ],
  '0>3': [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, -2],
    [1, -2],
  ],
};

const I_KICKS: TKickTable = {
  '0>1': [
    [0, 0],
    [-2, 0],
    [1, 0],
    [-2, -1],
    [1, 2],
  ],
  '1>0': [
    [0, 0],
    [2, 0],
    [-1, 0],
    [2, 1],
    [-1, -2],
  ],
  '1>2': [
    [0, 0],
    [-1, 0],
    [2, 0],
    [-1, 2],
    [2, -1],
  ],
  '2>1': [
    [0, 0],
    [1, 0],
    [-2, 0],
    [1, -2],
    [-2, 1],
  ],
  '2>3': [
    [0, 0],
    [2, 0],
    [-1, 0],
    [2, 1],
    [-1, -2],
  ],
  '3>2': [
    [0, 0],
    [-2, 0],
    [1, 0],
    [-2, -1],
    [1, 2],
  ],
  '3>0': [
    [0, 0],
    [1, 0],
    [-2, 0],
    [1, -2],
    [-2, 1],
  ],
  '0>3': [
    [0, 0],
    [-1, 0],
    [2, 0],
    [-1, 2],
    [2, -1],
  ],
};

/** The offsets to try, in order, when rotating; `y` points down like the board. */
export function wallKicks(kind: TBlockKind, from: TBlockRotation, to: TBlockRotation) {
  // The O piece looks the same in every orientation.
  if (kind === 'O') return [{ x: 0, y: 0 }];
  const table = kind === 'I' ? I_KICKS : COMMON_KICKS;
  return table[`${from}>${to}`].map(([x, y]) => ({ x, y: y === 0 ? 0 : -y }));
}
