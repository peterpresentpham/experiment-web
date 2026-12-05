import { MouseEvent, useCallback, useEffect, useRef } from 'react';

const DELAY = 170;
const INTERVAL = 60;

/**
 * Button handlers that act on press and, when `repeats`, keep acting while the button is held.
 * A keyboard "click" acts once; the click that follows a pointer press is ignored.
 */
export default function useHoldRepeat(action: () => void, repeats: boolean) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const stop = useCallback(() => clearTimeout(timer.current), []);
  useEffect(() => stop, [stop]);

  function repeat(delay: number) {
    timer.current = setTimeout(() => {
      action();
      repeat(INTERVAL);
    }, delay);
  }

  return {
    onPointerDown: () => {
      stop();
      action();
      if (repeats) repeat(DELAY);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: (event: MouseEvent) => {
      // `detail` is 0 when the click comes from the keyboard.
      if (event.detail === 0) action();
    },
  };
}
