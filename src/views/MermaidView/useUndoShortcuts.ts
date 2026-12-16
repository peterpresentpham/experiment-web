'use client';

import { useEffect } from 'react';
import { useMermaidStore } from 'src/states/mermaid.state';

/**
 * Undo and redo for the whole page. A redraw drops the focus, and a shortcut left to the browser
 * then runs its own undo on the code box and garbles the code. Text fields keep their own undo.
 */
export default function useUndoShortcuts() {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      const isRedo = (key == 'z' && event.shiftKey) || (key == 'y' && event.ctrlKey);
      if (key != 'z' && !isRedo) return;
      const target = event.target as Element;
      if (target.closest?.('input, textarea, select, [contenteditable], [role="dialog"]')) return;
      event.preventDefault();
      const { fn } = useMermaidStore.getState();
      if (isRedo) fn.redo();
      else fn.undo();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
