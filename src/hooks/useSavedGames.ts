import { useMemo, useSyncExternalStore } from 'react';
import { readSavedGames, TSavedGames } from 'src/services/saved-games.utils';

const NONE = JSON.stringify({ inProgress: [], records: {} } satisfies TSavedGames);

// Compared as text, because a snapshot has to be equal between renders when nothing changed.
function snapshot() {
  try {
    return JSON.stringify(readSavedGames((key) => window.localStorage.getItem(key)));
  } catch {
    // Storage can be blocked altogether.
    return NONE;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
}

/** Games in progress and records saved in this browser; empty on the server. */
export default function useSavedGames() {
  const text = useSyncExternalStore(subscribe, snapshot, () => NONE);
  return useMemo(() => JSON.parse(text) as TSavedGames, [text]);
}
