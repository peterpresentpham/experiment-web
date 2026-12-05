import { useEffect } from 'react';
import { useBlocksStore } from 'src/states/blocks.state';
import { useDialogStore } from 'src/states/dialog.state';

const STEP = 50;

/**
 * Drives the clock of the game, and pauses it whenever the player cannot watch the board: the tab
 * is hidden, a dialog is open or the page is left.
 */
export default function useBlocksLoop() {
  const isPlaying = useBlocksStore((state) => state.status === 'playing');

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => useBlocksStore.getState().fn.tick(STEP), STEP);
    return () => clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    const pause = () => useBlocksStore.getState().fn.pause();
    function onVisibilityChange() {
      if (document.visibilityState === 'hidden') pause();
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    const unsubscribe = useDialogStore.subscribe(({ dialog }) => {
      if (Object.values(dialog).some(Boolean)) pause();
    });
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      unsubscribe();
      pause();
    };
  }, []);
}
