'use client';

import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  PIKACHU_MAX_BOARD_PIECE_SIZE,
  PIKACHU_NUM_TYPES,
  PIKACHU_PIECE_SIZE,
  pikachuPieceSrc,
} from 'src/configs/pikachu.constance';
import GameOverlay from 'src/components/games/GameOverlay';
import useFitBoard from 'src/hooks/useFitBoard';
import { hasPieces } from 'src/services/pikachu/round.utils';
import usePikachuNewGame from 'src/hooks/usePikachuNewGame';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { formatClock } from 'src/services';
import useAssetsPreLoader from 'src/hooks/useAssetsPreLoader';
import useEnableSoundtrack from 'src/hooks/useEnableSoundtrack';
import { PikachuMachineContext, usePikachuSend } from 'src/state-machine/pikachu.state-machine';
import { usePikachuStore } from 'src/states/pikachu.state';
import { PikachuMachineEvent, PikachuMachineState } from 'src/types/pikachu.type';
import HeaderConfig from './HeaderConfig';
import PikachuBoard from './PikachuBoard';

function PikachuViewLayout() {
  const hasLoadedSaveRef = useRef(false);
  const {
    board,
    play,
    bestScore,
    metadata: { numberOfColumns, numberOfRows, imgType },
  } = usePikachuStore();
  const text = useMessages(pikachuMessages);
  const { actions } = useMessages(commonMessages);
  const send = usePikachuSend();
  const isInitial = PikachuMachineContext.useSelector(
    (snapshot) => snapshot.value === PikachuMachineState.INITIAL
  );
  useEnableSoundtrack();
  const assets = useMemo(() => {
    return Array.from({ length: PIKACHU_NUM_TYPES }, (_, i) => pikachuPieceSrc(imgType, i + 1));
  }, [imgType]);
  useAssetsPreLoader(assets);

  const { ref: boardContainerRef, size } = useFitBoard(
    useCallback(
      (width, height) => {
        const columnSize = width / (numberOfColumns + 2);
        const rowSize = height / (numberOfRows + 2);
        return Math.min(columnSize, rowSize, PIKACHU_MAX_BOARD_PIECE_SIZE);
      },
      [numberOfColumns, numberOfRows]
    ),
    PIKACHU_PIECE_SIZE
  );

  const startNewGame = usePikachuNewGame();
  // Random mode ends with its one board; the other mode deals the next round.
  const isWon = isInitial && board.length > 0 && !hasPieces(board);

  useEffect(() => {
    if (hasLoadedSaveRef.current || !isInitial) return;
    // First visit: the game is there to play right away.
    if (board.length === 0) {
      hasLoadedSaveRef.current = true;
      startNewGame();
      return;
    }
    // A cleared board (e.g. saved right after winning random mode) waits for a new game instead.
    if (!hasPieces(board)) return;

    hasLoadedSaveRef.current = true;
    send({ type: PikachuMachineEvent.LOAD_SAVE_GAME });
  }, [board, send, isInitial, startNewGame]);

  // The clock stops while the tab is hidden and once the game is won.
  useEffect(() => {
    if (isInitial) return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') usePikachuStore.getState().fn.tick();
    }, 1000);
    return () => clearInterval(id);
  }, [isInitial]);

  return (
    <div className="container flex flex-1 flex-col gap-3">
      <HeaderConfig />
      <div
        ref={boardContainerRef}
        className="relative flex min-h-72 min-w-0 flex-1 items-center justify-center overflow-hidden"
      >
        {!isInitial && <PikachuBoard size={size} />}
        {isWon && (
          <GameOverlay
            tone="win"
            message={text.win}
            detail={`${text.score(play.score)} · ${formatClock(play.elapsed)}`}
            highlight={play.score > 0 && play.score === bestScore ? text.newBest : undefined}
            action={actions.newGame}
            onAction={startNewGame}
            autoFocus
          />
        )}
      </div>
    </div>
  );
}

export default function PikachuView() {
  return (
    <PikachuMachineContext.Provider>
      <PikachuViewLayout />
    </PikachuMachineContext.Provider>
  );
}
