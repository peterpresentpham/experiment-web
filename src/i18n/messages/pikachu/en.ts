import type { TPikachuMessages } from './type';

export const pikachuEn: TPikachuMessages = {
  meta: {
    title: 'Pikachu tile matching game (Onet) online',
    description:
      'Play Pikachu (Onet) tile matching free in your browser: link pairs of matching tiles, the board shifts by a new rule each round, with several tile sets.',
  },
  title: 'Pikachu',
  transforms: {
    normal: 'Normal',
    fallDown: 'Fall down',
    fallUp: 'Fall up',
    shiftLeft: 'Shift left',
    shiftRight: 'Shift right',
    splitHorizontally: 'Split horizontally',
    mergeHorizontally: 'Merge horizontally',
    splitVertically: 'Split vertically',
    mergeVertically: 'Merge vertically',
    shiftUpLeft: 'Shift up left',
    shiftUpRight: 'Shift up right',
    shiftDownLeft: 'Shift down left',
    shiftDownRight: 'Shift down right',
    spreadOut: 'Spread out',
    collapseToCenter: 'Collapse to center',
  },
  round: (round, transform) => `Round ${round} · ${transform}`,
  randomType: (transform) => `Shuffle · ${transform}`,
  hint: 'Hint',
  changeBoard: 'Change board',
  outOfMove: 'No moves left, the board was shuffled',
  win: 'You win!',
  piece: (value, row, column) => `Piece ${value}, row ${row}, column ${column}`,
  config: {
    title: 'Pikachu config',
    board: 'Board config',
    imageType: 'Image type',
    imageSets: {
      magic: 'Magic items',
      'vietnamese-food': 'Vietnamese food',
      mythical: 'Mythical creatures',
    },
    lines: 'Number of lines',
    rounds: 'Board shift rules',
    roundsHint: 'Drag to reorder: round 1 uses the first rule, round 2 the second, and so on.',
    roundsRandomHint: 'A rule is picked at random from this list.',
    unusedHint: 'Unused rules: drag one into the list below to use it.',
    reset: 'Reset',
    removeRound: 'Remove round',
    gameType: 'Game type',
    normal: 'Normal',
    normalHint:
      'Clear the board to reach the next round. After each match the board shifts by the rule of the current round.',
    randomBoard: 'Shuffle',
    randomBoardHint:
      'A single board: clear it to win. The shift rule is picked at random and changes every 5 matches.',
    extra: 'Extra option',
    stacked: 'Stacked',
    stackedHint:
      'Some pieces hide another piece underneath. Clearing such a piece shows the hidden one in its place instead of leaving an empty cell.',
  },
  instruction: {
    title: 'Pikachu instructions',
  },
};
