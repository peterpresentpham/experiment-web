import type { TCaroMoveSource } from 'src/services/caro-game-report/validate';
import { logCaroEvent } from 'src/services/caro-dev-log';
import { findMachineMove, learnFromGame, TCaroMachineRequest } from 'src/services/caro-machine';
import {
  mergeExperience,
  TExperienceBook,
  TExperienceEntry,
  TGameRecord,
} from 'src/services/caro-machine/experience';
import { TCaroHellEngines, TCaroMachineLevel, TCaroWinMode } from 'src/types/caro.type';

export type TExperienceEntries = Array<[string, TExperienceEntry]>;

export type TCaroMachineWorkerRequest =
  | { type: 'book'; entries: TExperienceEntries }
  | ({ type: 'move'; id: number } & Omit<TCaroMachineRequest, 'book'>)
  | {
      type: 'learn';
      record: TGameRecord;
      level: TCaroMachineLevel;
      /** 0 or 1 when someone won, -1 for a draw. */
      winner: number;
      /** How long the analysis may take. */
      budgetMs: number;
    }
  /** Hell level: load the engines for this rule before the first move. */
  | { type: 'warm-up'; winMode: TCaroWinMode }
  /** Easy to hard on boards above 3x3: start loading Tengen and the book before the first move. */
  | { type: 'preload-levels' };

export type TCaroMachineWorkerResponse =
  /** `source`: which part of the hell level chose the move (other levels leave it out). */
  | { type: 'move'; id: number; location: number; source?: TCaroMoveSource }
  /** The move could not be found: the page restarts the worker or reloads. */
  | { type: 'move-failed'; id: number }
  | { type: 'learned'; entries: TExperienceEntries }
  | { type: 'hell-engines'; engines: TCaroHellEngines };

// The worker keeps its own copy of the book so it is not cloned into every move request.
let book: TExperienceBook = new Map();

function reply(response: TCaroMachineWorkerResponse) {
  self.postMessage(response);
}

// Each level's engines are only loaded once that level needs them.
const loadTengen = () => import('src/services/caro-tengen/player');
const loadLevels = () => import('src/services/caro-tengen/levels');

// What the header shows: the last engine report, kept up to date after each move.
let engines: TCaroHellEngines | null = null;
function reportEngines(next: TCaroHellEngines) {
  engines = next;
  reply({ type: 'hell-engines', engines: next });
}

/** Finds and sends the machine's move. */
async function playMove(message: Extract<TCaroMachineWorkerRequest, { type: 'move' }>) {
  const { id, type: _type, ...request } = message;
  if (request.level == 'hell' && request.size != 3) {
    const player = await loadTengen();
    const found = await player.findTengenMove(request, book);
    // Once the warm-up reported them, the header follows the engines' later changes.
    const now = player.engineLoads();
    if (engines && (now.rapfi != engines.rapfi || now.tengen != engines.tengen)) reportEngines(now);
    reply({ type: 'move', id, ...found });
    if (found.source == 'tengen') player.remeasureTengenOnce();
  } else if (request.level != 'hell' && request.size != 3) {
    const { findLevelMove } = await loadLevels();
    const { location } = await findLevelMove({ ...request, level: request.level }, book);
    reply({ type: 'move', id, location });
  } else {
    reply({ type: 'move', id, location: findMachineMove({ ...request, book }) });
  }
}

/** Studies a finished game and returns the lessons for the book. */
function learn(message: Extract<TCaroMachineWorkerRequest, { type: 'learn' }>) {
  const { record, level, winner, budgetMs } = message;
  const didMachineLose = winner >= 0 && winner != record.machineTurn;
  const entries = learnFromGame(record, book, didMachineLose, budgetMs);
  logCaroEvent({ type: 'game', level, winner, record, learned: entries });
  return entries;
}

async function handle(message: TCaroMachineWorkerRequest) {
  if (message.type == 'book') {
    book = mergeExperience(new Map(), message.entries);
    logCaroEvent({ type: 'book', lessons: book.size });
  } else if (message.type == 'move') {
    try {
      await playMove(message);
    } catch (error) {
      // A chunk that no longer exists (a tab opened before a deploy), an engine that crashed:
      // the page must hear of it, or the machine never moves and nothing says why.
      reply({ type: 'move-failed', id: message.id });
      throw error;
    }
  } else if (message.type == 'learn') {
    // Always answers, so the page's queue of games to study moves on.
    let entries: TExperienceEntries = [];
    try {
      entries = learn(message);
    } catch (error) {
      console.error('[caro] could not study the game', error);
    }
    reply({ type: 'learned', entries });
  } else if (message.type == 'warm-up') {
    const player = await loadTengen();
    await player.warmUpTengen(message.winMode, reportEngines);
  } else if (message.type == 'preload-levels') {
    (await loadLevels()).preloadLevels();
  }
}

// Runs the search off the main thread so the board stays responsive while the machine thinks.
// Messages are handled one at a time, in order, even when the hell level awaits its engine. A
// warm-up or preload only starts downloads, so it runs beside the queue: a move must not wait
// for them.
let queue = Promise.resolve();
self.onmessage = (event: MessageEvent<TCaroMachineWorkerRequest>) => {
  if (event.data.type == 'warm-up' || event.data.type == 'preload-levels') {
    handle(event.data).catch((error) => console.error(error));
    return;
  }
  queue = queue.then(() => handle(event.data)).catch((error) => console.error(error));
};
