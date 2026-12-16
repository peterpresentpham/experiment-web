import { TCaroMachineLevel, TTurn } from 'src/types/caro.type';

type TPlayedGame = {
  steps: { [location: number]: TTurn };
  stepsOrder: Array<number>;
  machineTurn: TTurn;
  machineMoveLevels: { [location: number]: TCaroMachineLevel };
};

/**
 * The levels that played the machine's moves of a game. The level picked now says nothing about
 * them: it can be changed during a game or after it ended. A move with no recorded level (a game
 * saved by an older build) is `null`.
 */
function playedLevels({ steps, stepsOrder, machineTurn, machineMoveLevels }: TPlayedGame) {
  return stepsOrder
    .filter((location) => steps[location] == machineTurn)
    .map((location) => machineMoveLevels[location] ?? null);
}

/** Whether no other level played a move of this game. True before the machine's first move. */
export function isHellOnlyGame(game: TPlayedGame) {
  return playedLevels(game).every((level) => level == 'hell');
}

/**
 * The level to study a finished game as (the weakest that played in it), or null when it must not
 * be studied: no machine move, a move by easy, or a move by an unknown level.
 */
export function learnableLevel(game: TPlayedGame): TCaroMachineLevel | null {
  const levels = playedLevels(game);
  if (levels.length == 0 || levels.some((level) => level == null || level == 'easy')) return null;
  if (levels.includes('medium')) return 'medium';
  return levels.includes('hard') ? 'hard' : 'hell';
}
