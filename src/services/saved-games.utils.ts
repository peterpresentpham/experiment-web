/** Games that keep a game in progress or a record in the browser. */
export type TSavedGameId = 'caro' | 'pikachu' | 'sudoku' | 'snake' | 'blocks';

/** What there is to say about a game in progress; the view words it. */
export type TGameInProgress = {
  id: TSavedGameId;
  detail: { kind: 'moves' | 'score' | 'time'; value: number };
};

export type TSavedGames = {
  inProgress: TGameInProgress[];
  /** Best scores, only of the games that have one. */
  records: Partial<Record<TSavedGameId, number>>;
};

type TSaved = Record<string, unknown>;

const numberOr = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;
const isRecord = (value: unknown): value is TSaved =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The state a store saved, or an empty one: saved data may be missing, old or broken. */
function readState(text: string | null): TSaved {
  if (!text) return {};
  try {
    const saved: unknown = JSON.parse(text);
    return isRecord(saved) && isRecord(saved.state) ? saved.state : {};
  } catch {
    return {};
  }
}

/**
 * Reads the games worth going back to straight from what their stores save, so that the home page
 * does not load the code of every game. Anything unexpected counts as "no game".
 */
export function readSavedGames(getItem: (key: string) => string | null): TSavedGames {
  const inProgress: TGameInProgress[] = [];
  const records: TSavedGames['records'] = {};

  const caro = readState(getItem('experiment.caro'));
  const moves = Array.isArray(caro.stepsOrder) ? caro.stepsOrder.length : 0;
  const size = isRecord(caro.metadata) ? numberOr(caro.metadata.size, 0) : 0;
  const isCaroOver = !!caro.winState || !!caro.isBlindForceOver || moves >= size * size;
  if (moves > 0 && !isCaroOver)
    inProgress.push({ id: 'caro', detail: { kind: 'moves', value: moves } });

  const pikachu = readState(getItem('experiment.pikachu'));
  const hasPieces =
    Array.isArray(pikachu.board) &&
    pikachu.board.some((row) => Array.isArray(row) && row.some((value) => value > 0));
  const pikachuScore = isRecord(pikachu.play) ? numberOr(pikachu.play.score, 0) : 0;
  // A board is dealt on the first visit: it only counts as started after the first match.
  if (hasPieces && pikachuScore > 0)
    inProgress.push({ id: 'pikachu', detail: { kind: 'score', value: pikachuScore } });

  const sudoku = readState(getItem('experiment.sudoku'));
  if (sudoku.status === 'playing')
    inProgress.push({
      id: 'sudoku',
      detail: { kind: 'time', value: numberOr(sudoku.elapsed, 0) },
    });

  const snakeScores = readState(getItem('experiment.snake')).bestScores;
  const best = {
    pikachu: numberOr(pikachu.bestScore, 0),
    snake: isRecord(snakeScores)
      ? Math.max(0, ...Object.values(snakeScores).map((score) => numberOr(score, 0)))
      : 0,
    blocks: numberOr(readState(getItem('experiment.blocks')).bestScore, 0),
  };
  for (const id of ['pikachu', 'snake', 'blocks'] as const)
    if (best[id] > 0) records[id] = best[id];

  return { inProgress, records };
}
