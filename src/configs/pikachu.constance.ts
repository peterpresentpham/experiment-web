import { TPikachuImg, TPikachuTransform } from 'src/types/pikachu.type';

export const PIKACHU_PIECE_SIZE = 52;
// Largest cell of the playing board, which grows past the default size on big screens.
export const PIKACHU_MAX_BOARD_PIECE_SIZE = 64;

export const pikachuRoundTransformations: Array<TPikachuTransform> = [
  'normal',
  'fallDown',
  'fallUp',
  'shiftLeft',
  'shiftRight',
  'splitHorizontally',
  'mergeHorizontally',
  'splitVertically',
  'mergeVertically',
  'shiftUpLeft',
  'shiftUpRight',
  'shiftDownLeft',
  'shiftDownRight',
  'spreadOut',
  'collapseToCenter',
];

export const pikachuImageSets: Array<TPikachuImg> = ['magic', 'vietnamese-food', 'mythical'];

// Share of the cells that hide a second piece when stacking is on.
export const PIKACHU_STACK_RATIO = 0.5;

// Every image set has this many different pieces.
export const PIKACHU_NUM_TYPES = 90;

// Pieces that are hard to tell apart at board size: a new deal takes at most one of each group (see
// `pickTypeOrder`). The groups must outnumber the types a board uses (36 on the largest size).
export const pikachuLookalikes: Record<TPikachuImg, Array<Array<number>>> = {
  magic: [],
  mythical: [
    // Purple pointed hats with a face.
    [47, 80],
  ],
  'vietnamese-food': [
    // Bowls, by the colour of the bowl and what is in it.
    [19, 72],
    [20, 21, 25],
    [23, 26, 66],
    [9, 24, 31, 67],
    [27, 65],
    // White and flat food on plates.
    [12, 14, 58],
    [33, 36],
    [2, 57],
    // Wrapped in leaves.
    [6, 15, 17],
    [3, 56],
    [16, 18],
    // Golden fried food and pastry.
    [4, 70],
    [8, 48],
    [13, 47],
    [40, 49, 63],
    [50, 53, 62, 77],
    // Green cakes.
    [7, 68],
    // Cut fruit.
    [73, 74],
    // Dark and milky drinks.
    [82, 85, 90],
  ],
};

export function pikachuPieceSrc(imgType: TPikachuImg, value: number) {
  return `/pikachu-${imgType}/piece${value}.webp`;
}
