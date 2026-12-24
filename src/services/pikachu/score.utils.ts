/** Seconds after a match within which the next one continues the combo. */
export const COMBO_SECONDS = 6;
const MATCH_POINTS = 10;
const MAX_MULTIPLIER = 5;

/** The length of the combo after a match at `elapsed`, given the one before it. */
export function nextCombo(combo: number, lastMatchAt: number | null, elapsed: number) {
  return lastMatchAt !== null && elapsed - lastMatchAt <= COMBO_SECONDS ? combo + 1 : 1;
}

/** Points of the match that brings the combo to `combo`. */
export function matchPoints(combo: number) {
  return MATCH_POINTS * Math.min(combo, MAX_MULTIPLIER);
}
