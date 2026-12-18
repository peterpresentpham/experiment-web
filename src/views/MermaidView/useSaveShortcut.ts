'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';

/** Cmd/Ctrl+S saves the pages instead of the web page, also while typing in a field. */
export default function useSaveShortcut(onSave: () => void) {
  const latest = useRef(onSave);
  useLayoutEffect(() => {
    latest.current = onSave;
  });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() != 's') return;
      event.preventDefault();
      const isInDialog = !!(event.target as Element).closest?.('[role="dialog"]');
      if (!event.repeat && !isInDialog) latest.current();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
