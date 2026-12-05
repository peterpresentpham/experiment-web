import { useEffect } from 'react';
import { tickInterval } from 'src/services/snake/game.utils';
import { useDialogStore } from 'src/states/dialog.state';
import { useSnakeStore } from 'src/states/snake.state';

/**
 * Drives the clock of the game, and pauses it whenever the player cannot watch the board: the tab
 * is hidden, a dialog is open or the page is left.
 */
export default function useSnakeLoop() {
  const status = useSnakeStore((state) => state.status);
  const speed = useSnakeStore((state) => state.speed);

  useEffect(() => {
    if (status !== 'playing') return;
    let timer: ReturnType<typeof setTimeout>;
    // Re-scheduled after every tick because the interval shrinks as the score grows.
    function schedule() {
      timer = setTimeout(
        () => {
          useSnakeStore.getState().fn.tick();
          schedule();
        },
        tickInterval(speed, useSnakeStore.getState().game.score)
      );
    }
    schedule();
    return () => clearTimeout(timer);
  }, [status, speed]);

  useEffect(() => {
    const pause = () => useSnakeStore.getState().fn.pause();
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
