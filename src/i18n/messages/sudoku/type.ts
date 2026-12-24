import { TSudokuDifficulty, TSudokuTechnique, TSudokuUnitKind } from 'src/types/sudoku.type';

/** What a technique's explanation can mention; cells are named like `R3C4` (row 3, column 4). */
export type TSudokuExplainContext = {
  /** The cell that receives the digit, for a placement. */
  cell: string;
  digit: number;
  /** The cells that form the pattern. */
  cells: string[];
  /** The digits the pattern is about. */
  digits: number[];
  /** The row, column or box the pattern lives in, like "row 3". */
  unit: string;
  /** What gets removed, like "R1C2: 4, 5; R3C3: 4". */
  removed: string;
};

export type TSudokuMessages = {
  meta: { title: string; description: string };
  title: string;
  difficulty: Record<TSudokuDifficulty, string>;
  modes: { random: string; daily: string };
  status: {
    mistakes: (count: number) => string;
    hints: (count: number) => string;
    generating: string;
    won: (time: string) => string;
    dailySolved: (time: string) => string;
    dailyLabel: (date: string) => string;
    fallback: (difficulty: string) => string;
  };
  actions: {
    notes: string;
    erase: string;
    redo: string;
    hint: string;
    autoNotes: string;
    checkMistakes: string;
    daily: string;
    reveal: string;
    dismiss: string;
  };
  newGame: { difficulty: string; random: string };
  stats: {
    title: string;
    wins: string;
    best: string;
    daily: string;
    dailyHint: string;
    previousMonth: string;
    nextMonth: string;
    /** `time` is null for a day not solved yet. */
    day: (date: string, time: string | null) => string;
  };
  board: {
    label: string;
    cell: (row: number, column: number, value: number, isGiven: boolean) => string;
    emptyCell: (row: number, column: number, notes: number[]) => string;
    pad: string;
    padDigit: (digit: number, left: number) => string;
  };
  units: Record<TSudokuUnitKind, (index: number) => string>;
  techniques: Record<TSudokuTechnique, string>;
  hint: {
    title: string;
    mistake: (cells: string[]) => string;
    reveal: (cell: string, digit: number) => string;
    step: (index: number, technique: string, text: string) => string;
  };
  explain: Record<TSudokuTechnique, (context: TSudokuExplainContext) => string>;
  instruction: { title: string; rules: string[]; controls: string[] };
};
