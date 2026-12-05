import { useEffect } from 'react';
import { useBlocksStore } from 'src/states/blocks.state';

type TCommand = 'left' | 'right' | 'down' | 'rotate' | 'rotateBack' | 'drop' | 'hold' | 'pause';

// Physical key codes, so the letters work whatever the keyboard layout or input method.
const KEYS: Record<string, TCommand> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowDown: 'down',
  ArrowUp: 'rotate',
  KeyA: 'left',
  KeyD: 'right',
  KeyS: 'down',
  KeyW: 'rotate',
  KeyX: 'rotate',
  KeyZ: 'rotateBack',
  KeyC: 'hold',
  KeyP: 'pause',
  Escape: 'pause',
  Space: 'drop',
};
// Holding the key keeps moving; every other command needs a fresh press.
const REPEATABLE: TCommand[] = ['left', 'right', 'down'];

/** Marks the area where Space belongs to the game even when one of its buttons has focus. */
export const BLOCKS_AREA_ATTRIBUTE = 'data-blocks-area';

function isForeignSpace(event: KeyboardEvent) {
  if (event.code !== 'Space') return false;
  const target = event.target as HTMLElement | null;
  return target !== document.body && !target?.closest(`[${BLOCKS_AREA_ATTRIBUTE}]`);
}

function run(command: TCommand) {
  const { status, fn } = useBlocksStore.getState();
  // A finished game stays on screen: someone still hammering the drop key must not clear it.
  if (status === 'over') return;
  if (command === 'pause') fn.toggle();
  else if (status !== 'playing') {
    if (command === 'drop') fn.toggle();
  } else if (command === 'left') fn.move(-1);
  else if (command === 'right') fn.move(1);
  else if (command === 'down') fn.softDrop();
  else if (command === 'rotate') fn.rotate(1);
  else if (command === 'rotateBack') fn.rotate(-1);
  else if (command === 'drop') fn.hardDrop();
  else fn.hold();
}

/** Keyboard play: arrows or WASD, Z/X to rotate, Space to drop, C to hold, P or Escape to pause. */
export default function useBlocksKeyboard() {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [role="dialog"]')) return;
      const command = KEYS[event.code];
      if (!command || isForeignSpace(event)) return;
      event.preventDefault();
      if (!event.repeat || REPEATABLE.includes(command)) run(command);
    }
    // Some browsers click a focused button on key release.
    function onKeyUp(event: KeyboardEvent) {
      if (event.code === 'Space' && !isForeignSpace(event)) event.preventDefault();
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);
}
