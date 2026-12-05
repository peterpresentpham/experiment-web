import type { TCaroDevice } from 'src/services/caro-game-report/validate';

/** The analysis of a finished game on a desktop: one core, at most this long. */
export const LEARN_TIME_BUDGET_MS = 30_000;
/** On a phone the same analysis heats it up and slows down everything else on it. */
export const MOBILE_LEARN_TIME_BUDGET_MS = 10_000;

/** How long looking for the losing move and missed wins may take on this device. */
export function learnBudgetMs(device: TCaroDevice) {
  return device == 'desktop' ? LEARN_TIME_BUDGET_MS : MOBILE_LEARN_TIME_BUDGET_MS;
}
