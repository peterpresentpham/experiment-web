import type { TSudokuMessages } from './type';

export const sudokuEn: TSudokuMessages = {
  meta: {
    title: 'Play Sudoku online free',
    description:
      'Play Sudoku free in your browser: four difficulty levels, a daily puzzle, pencil notes, undo and hints that explain the solving technique.',
  },
  title: 'Sudoku',
  difficulty: { easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' },
  modes: { random: 'Random', daily: 'Daily' },
  status: {
    mistakes: (count) => `Mistakes ${count}`,
    hints: (count) => `Hints ${count}`,
    generating: 'Generating a puzzle…',
    won: (time) => `Solved in ${time}!`,
    dailySolved: (time) => `Daily solved · best ${time}`,
    dailyLabel: (date) => `Daily ${date}`,
    fallback: (difficulty) => `No ${difficulty} puzzle was found in time; this one is close.`,
  },
  actions: {
    notes: 'Notes',
    erase: 'Erase',
    redo: 'Redo',
    hint: 'Hint',
    autoNotes: 'Fill notes',
    checkMistakes: 'Check mistakes',
    daily: 'Daily puzzle',
    reveal: 'Fill it in',
    dismiss: 'Dismiss',
  },
  newGame: { difficulty: 'Difficulty', random: 'Random puzzle' },
  stats: {
    title: 'Statistics',
    wins: 'Puzzles solved',
    best: 'Best time',
    daily: 'Daily puzzles',
    dailyHint: 'Solved days are green. Pick a day to play its puzzle.',
    previousMonth: 'Previous month',
    nextMonth: 'Next month',
    day: (date, time) => `${date}: ${time === null ? 'not solved' : `solved in ${time}`}`,
  },
  board: {
    label: 'Sudoku board',
    cell: (row, column, value, isGiven) =>
      `Row ${row}, column ${column}, ${value}${isGiven ? ', given' : ''}`,
    emptyCell: (row, column, notes) =>
      `Row ${row}, column ${column}, empty${notes.length ? `, notes ${notes.join(' ')}` : ''}`,
    pad: 'Digits',
    padDigit: (digit, left) => `${digit}, ${left} left`,
  },
  units: {
    row: (index) => `row ${index}`,
    column: (index) => `column ${index}`,
    box: (index) => `box ${index}`,
  },
  techniques: {
    nakedSingle: 'Naked single',
    hiddenSingle: 'Hidden single',
    nakedPair: 'Naked pair',
    nakedTriple: 'Naked triple',
    hiddenPair: 'Hidden pair',
    pointing: 'Pointing',
    claiming: 'Claiming',
    xWing: 'X-Wing',
    yWing: 'Y-Wing',
  },
  hint: {
    title: 'Hint',
    mistake: (cells) =>
      `Something is wrong first: ${cells.join(', ')} ${cells.length > 1 ? 'hold' : 'holds'} a digit that does not belong in the solution.`,
    reveal: (cell, digit) =>
      `No technique applies here, so the answer is revealed: ${cell} is ${digit}.`,
    step: (index, technique, text) => `${index}. ${technique}: ${text}`,
  },
  explain: {
    nakedSingle: ({ cell, digit }) => `${cell} has only one candidate left, ${digit}.`,
    hiddenSingle: ({ cell, digit, unit }) => `In ${unit}, ${digit} can only go in ${cell}.`,
    nakedPair: ({ cells, digits, unit, removed }) =>
      `${cells.join(' and ')} can only be ${digits.join(' or ')}, so those two digits belong to them in ${unit}. Remove ${removed}.`,
    nakedTriple: ({ cells, digits, unit, removed }) =>
      `${cells.join(', ')} share only the digits ${digits.join(', ')}, so those digits belong to them in ${unit}. Remove ${removed}.`,
    hiddenPair: ({ cells, digits, unit, removed }) =>
      `In ${unit}, ${digits.join(' and ')} fit only ${cells.join(' and ')}, so those cells can hold nothing else. Remove ${removed}.`,
    pointing: ({ cells, digits, unit, removed }) =>
      `In ${unit}, ${digits[0]} fits only ${cells.join(', ')}, which sit on one line, so it cannot appear elsewhere on that line. Remove ${removed}.`,
    claiming: ({ cells, digits, unit, removed }) =>
      `In ${unit}, ${digits[0]} fits only ${cells.join(', ')}, which sit in one box, so it cannot appear elsewhere in that box. Remove ${removed}.`,
    xWing: ({ cells, digits, removed }) =>
      `${digits[0]} fits only the corners ${cells.join(', ')} of a rectangle, so it is in two opposite corners and cannot appear elsewhere on those lines. Remove ${removed}.`,
    yWing: ({ cells, digits, removed }) =>
      `${cells[0]} (${digits[0]}/${digits[1]}) sees ${cells[1]} (${digits[0]}/${digits[2]}) and ${cells[2]} (${digits[1]}/${digits[2]}): whichever it is, one of them becomes ${digits[2]}. Remove ${removed}.`,
  },
  instruction: {
    title: 'How to play Sudoku',
    rules: [
      'Fill every row, column and 3×3 box with the digits 1 to 9, each exactly once.',
      'Every puzzle has exactly one solution, so you never need to guess.',
      'Pencil notes let you write down the digits a cell could still be.',
      'Hint explains the next move with the technique behind it.',
    ],
    controls: [
      'Click a cell, then press 1-9 or a pad button. Press the same digit again to clear it.',
      'Arrow keys move, Backspace or Delete erases, N toggles notes, H asks for a hint.',
      'Ctrl/Cmd+Z undoes and Ctrl/Cmd+Shift+Z redoes.',
      'The daily puzzle is the same for everyone on a given date and difficulty.',
    ],
  },
};
