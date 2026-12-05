'use client';

import { useEffect, useSyncExternalStore } from 'react';
import GameStatus from 'src/components/games/GameStatus';
import useSnakeControls, { SNAKE_AREA_ATTRIBUTE } from 'src/hooks/useSnakeControls';
import useSnakeLoop from 'src/hooks/useSnakeLoop';
import { useMessages } from 'src/i18n/client';
import { snakeMessages } from 'src/i18n/messages/snake/client';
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
  const text = useMessages(snakeMessages);
  // The food is random and the records live in localStorage, so the game waits for the client.
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const { status, game, isNewBest } = useSnakeStore();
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

  const isFinished = status === 'over' || status === 'won';
  const result = status === 'won' ? text.status.won(game.score) : text.status.over(game.score);

  return (
    <div className="container flex flex-1 flex-col gap-3" {...{ [SNAKE_AREA_ATTRIBUTE]: true }}>
      <SnakeHeader />
      {isFinished && (
        <GameStatus isOver text={isNewBest ? `${result} ${text.status.newBest}` : result} />
      )}
      <div className="mx-auto flex w-full max-w-[min(36rem,70dvh)] flex-col gap-3">
        <SnakeBoard swipeHandlers={swipeHandlers} />
        <SnakeDPad />
      </div>
    </div>
  );
}
