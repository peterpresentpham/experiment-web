'use client';

import { useEffect, useSyncExternalStore } from 'react';
import useSnakeControls, { SNAKE_AREA_ATTRIBUTE } from 'src/hooks/useSnakeControls';
import useSnakeLoop from 'src/hooks/useSnakeLoop';
import { soundtrack } from 'src/services/soundtrack';
import { useConfigStore } from 'src/states/config.state';
import { useSnakeStore } from 'src/states/snake.state';
import { TSound } from 'src/types/global';
import SnakeBoard from './SnakeBoard';
import SnakeDPad from './SnakeDPad';
import SnakeHeader from './SnakeHeader';

const noopSubscribe = () => () => {};

function playSound(type: TSound) {
  soundtrack.play({ type, isEnabled: useConfigStore.getState().isSound });
}

export default function SnakeView() {
  // The food is random and the records live in localStorage, so the game waits for the client.
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const swipeHandlers = useSnakeControls();
  useSnakeLoop();

  useEffect(
    () =>
      useSnakeStore.subscribe((state, previous) => {
        if (state.status === 'over' && previous.status === 'playing') playSound(TSound.LOSE);
        else if (state.status === 'won' && previous.status === 'playing') playSound(TSound.WIN);
        else if (state.game.score > previous.game.score) playSound(TSound.MATCH);
      }),
    []
  );

  if (!isMounted) return null;

  return (
    <div className="container flex flex-1 flex-col gap-3" {...{ [SNAKE_AREA_ATTRIBUTE]: true }}>
      <SnakeHeader />
      <div className="mx-auto flex w-full max-w-[min(36rem,70dvh)] flex-col gap-3">
        <SnakeBoard swipeHandlers={swipeHandlers} />
        <SnakeDPad />
      </div>
    </div>
  );
}
