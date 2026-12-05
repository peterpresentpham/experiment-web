import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkWin } from 'src/services/caro.utils';
import { TCaroSizeBoard, TCaroWinMode, TTurn } from 'src/types/caro.type';

/** Shared helpers for the offline caro scripts. */

export const ROOT = resolve(import.meta.dirname, '../..');
// Overridable so a trial run does not touch the real data.
export const DATA_DIR = process.env.HELL_DATA_DIR ?? join(ROOT, 'ml-data/caro-hell');

export type TPlayer = (state: {
  steps: { [location: number]: TTurn };
  moves: Array<number>;
  size: TCaroSizeBoard;
  winMode: TCaroWinMode;
  turn: TTurn;
}) => TChoice | Promise<TChoice>;

type TChoice = {
  move: number;
  /** What chose the move, for players that combine several (e.g. "book"). */
  source?: string;
};

export type TPlayedGame = {
  size: TCaroSizeBoard;
  winMode: TCaroWinMode;
  moves: Array<number>;
  /** 0 or 1 when someone won, -1 for a draw. */
  winner: number;
};

/** Lets pending signals and timers run between long synchronous steps. */
const yieldToEvents = () => new Promise((resolve) => setImmediate(resolve));

/**
 * Plays one game; turn 0 moves first. Yields between moves so Ctrl+C is noticed during long games.
 */
export async function playGame(
  players: Record<TTurn, TPlayer>,
  size: TCaroSizeBoard,
  winMode: TCaroWinMode
): Promise<TPlayedGame> {
  const steps: { [location: number]: TTurn } = {};
  const moves: Array<number> = [];
  let winner = -1;

  for (let ply = 0; ply < size * size; ply++) {
    const turn = (ply % 2) as TTurn;
    await yieldToEvents();
    // External engines (other processes) answer asynchronously.
    const { move } = await players[turn]({ steps, moves, size, winMode, turn });
    if (move < 0 || steps[move] != undefined) break;
    steps[move] = turn;
    moves.push(move);
    const win = checkWin({ steps, currentStep: move, currentPlayer: turn, size }, winMode);
    if (win.winMode.length > 0) {
      winner = turn;
      break;
    }
  }
  return { size, winMode, moves, winner };
}

/**
 * A random empty cell within `radius` of a stone (near the centre on an empty board), as a person
 * might open.
 */
export function randomNearby(
  moves: ReadonlyArray<number>,
  size: number,
  radius: number,
  random: () => number = Math.random
) {
  const center = Math.floor(size / 2);
  if (moves.length == 0) {
    const row = center + Math.floor(random() * 3) - 1;
    const column = center + Math.floor(random() * 3) - 1;
    return row * size + column;
  }
  const taken = new Set(moves);
  const cells = new Set<number>();
  for (const move of moves) {
    const [row, column] = [Math.floor(move / size), move % size];
    for (let dr = -radius; dr <= radius; dr++)
      for (let dc = -radius; dc <= radius; dc++) {
        const [r, c] = [row + dr, column + dc];
        if (r >= 0 && c >= 0 && r < size && c < size && !taken.has(r * size + c))
          cells.add(r * size + c);
      }
  }
  const options = [...cells];
  return options[Math.floor(random() * options.length)];
}

export function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseNumber(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return value != undefined && Number.isFinite(parsed) ? parsed : fallback;
}

/** True when the module is the script being run, not imported by another script. */
export function isEntry(moduleUrl: string) {
  return process.argv[1] != undefined && moduleUrl == pathToFileURL(resolve(process.argv[1])).href;
}
