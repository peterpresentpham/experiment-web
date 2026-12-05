import { PointerEvent, useEffect, useRef } from 'react';
import { swipeDirection } from 'src/services/snake/game.utils';
import { useSnakeStore } from 'src/states/snake.state';
import { TSnakeDirection } from 'src/types/snake.type';

// Physical key codes, so WASD works whatever the keyboard layout or input method.
const KEYS: Record<string, TSnakeDirection> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyW: 'up',
  KeyS: 'down',
  KeyA: 'left',
  KeyD: 'right',
};
const SWIPE_THRESHOLD = 24;

/** Marks the area where Space means play/pause even when one of its buttons has focus. */
export const SNAKE_AREA_ATTRIBUTE = 'data-snake-area';

function isHandledSpace(event: KeyboardEvent) {
  if (event.code !== 'Space') return false;
  const target = event.target as HTMLElement | null;
  return target === document.body || !!target?.closest(`[${SNAKE_AREA_ATTRIBUTE}]`);
}

/** Keyboard play (arrows or WASD, Space to pause) and swipe handlers for the board. */
export default function useSnakeControls() {
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [role="dialog"]')) return;
      const { fn } = useSnakeStore.getState();
      const direction = KEYS[event.code];
      if (direction) fn.turn(direction);
      else if (isHandledSpace(event)) {
        if (!event.repeat) fn.toggle();
      } else return;
      event.preventDefault();
    }
    // Some browsers click a focused button on key release.
    function onKeyUp(event: KeyboardEvent) {
      if (isHandledSpace(event)) event.preventDefault();
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const end = () => {
    swipeStart.current = null;
  };

  return {
    onPointerDown: (event: PointerEvent) => {
      swipeStart.current = { x: event.clientX, y: event.clientY };
    },
    onPointerMove: (event: PointerEvent) => {
      const start = swipeStart.current;
      if (!start) return;
      const direction = swipeDirection(
        event.clientX - start.x,
        event.clientY - start.y,
        SWIPE_THRESHOLD
      );
      if (!direction) return;
      useSnakeStore.getState().fn.turn(direction);
      // Measuring from here lets one continuous drag steer several times.
      swipeStart.current = { x: event.clientX, y: event.clientY };
    },
    onPointerUp: end,
    onPointerCancel: end,
    onPointerLeave: end,
  };
}
