'use client';

import { useEffect, useSyncExternalStore } from 'react';
import GameStatus from 'src/components/games/GameStatus';
import useBlocksKeyboard, { BLOCKS_AREA_ATTRIBUTE } from 'src/hooks/useBlocksKeyboard';
import useBlocksLoop from 'src/hooks/useBlocksLoop';
import { useMessages } from 'src/i18n/client';
import { blocksMessages } from 'src/i18n/messages/blocks/client';
import { soundtrack } from 'src/services/soundtrack';
import { useBlocksStore } from 'src/states/blocks.state';
import { useConfigStore } from 'src/states/config.state';
import { TSound } from 'src/types/global';
import BlocksBoard from './BlocksBoard';
import BlocksHeader from './BlocksHeader';
import BlocksPad from './BlocksPad';
import BlocksPreview from './BlocksPreview';

const PREVIEW_COUNT = 3;
const noopSubscribe = () => () => {};

function playSound(type: TSound) {
  soundtrack.play({ type, isEnabled: useConfigStore.getState().isSound });
}

export default function BlocksView() {
  const text = useMessages(blocksMessages);
  // The pieces are random and the record lives in localStorage, so the game waits for the client.
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const { status, game, isNewBest } = useBlocksStore();
  useBlocksKeyboard();
  useBlocksLoop();

  useEffect(
    () =>
      useBlocksStore.subscribe((state, previous) => {
        if (state.status === 'over' && previous.status === 'playing') playSound(TSound.LOSE);
        else if (state.game.lines > previous.game.lines) playSound(TSound.MATCH);
        else if (state.game.locked > previous.game.locked) playSound(TSound.PLACE);
      }),
    []
  );

  if (!isMounted) return null;

  const result = text.status.over(game.score);
  const next = game.queue.slice(0, PREVIEW_COUNT);

  return (
    <div
      className="container flex flex-1 flex-col gap-3 lg:flex-row lg:items-start lg:justify-center lg:gap-6"
      {...{ [BLOCKS_AREA_ATTRIBUTE]: true }}
    >
      {/* Beside the board on wide screens, which leaves the full height to the board. */}
      <div className="flex flex-col gap-3 lg:w-72 lg:shrink-0">
        <BlocksHeader />
        {status === 'over' && (
          <GameStatus isOver text={isNewBest ? `${result} ${text.status.newBest}` : result} />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex items-start justify-center gap-2 sm:gap-4">
          <BlocksPreview
            title={text.preview.hold}
            label={text.preview.holdLabel(game.hold)}
            kinds={game.hold ? [game.hold] : []}
            isDimmed={!game.canHold}
          />
          {/* Twice as tall as wide, so the width is derived from the height left on screen. */}
          <div className="w-[max(10rem,calc((100dvh-15rem)/2))] min-w-0 lg:w-[calc((100dvh-7rem)/2)] pointer-coarse:w-[max(10rem,calc((100dvh-22rem)/2))] lg:pointer-coarse:w-[calc((100dvh-15rem)/2)]">
            <BlocksBoard />
          </div>
          <BlocksPreview
            title={text.preview.next}
            label={text.preview.nextLabel(next)}
            kinds={next}
          />
        </div>
        <BlocksPad />
      </div>
    </div>
  );
}
