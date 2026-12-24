'use client';

import { ComponentProps, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MAX_CARO_BOARD_SIZE, MIN_CARO_CELL_SIZE } from 'src/configs/constance';
import { useCaroStateContext } from 'src/context/caro-state.context';
import useFitBoard from 'src/hooks/useFitBoard';
import useGridNavigation from 'src/hooks/useGridNavigation';
import useKeepCellInView from 'src/hooks/useKeepCellInView';
import useMediaQuery from 'src/hooks/useMediaQuery';
import { cn } from 'src/lib/utils';
import { replaySteps } from 'src/services/caro-replay.utils';
import { soundtrack } from 'src/services/soundtrack';
import { useCaroStore } from 'src/states/caro.state';
import { TSound } from 'src/types/global';
import CaroCell from './CaroCell';
import CaroCoordinates, { COORDINATES_SIZE } from './CaroCoordinates';
import CaroGameOver from './CaroGameOver';
import CaroReplayBar from './CaroReplayBar';
import HeaderConfig from './HeaderConfig';

export default function CaroBoard(props: ComponentProps<'div'>) {
  const caroRef = useRef<HTMLDivElement | null>(null);
  const boardSize = useCaroStore((state) => state.metadata.size);
  const gameType = useCaroStore((state) => state.metadata.gameType);
  const numberOfBlindError = useCaroStore((state) => state.numberOfBlindError);
  const isBlindForceOver = useCaroStore((state) => state.isBlindForceOver);
  const steps = useCaroStore((state) => state.steps);
  const stepsOrder = useCaroStore((state) => state.stepsOrder);
  const lastStep = stepsOrder.at(-1);
  const winState = useCaroStore((state) => state.winState);
  const {
    shouldDisableBoard,
    isOver,
    outcome,
    playerText,
    fn: { move, reset },
  } = useCaroStateContext();

  const errorCount = numberOfBlindError[0] + numberOfBlindError[1];
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // How many moves of the finished game are shown; null when it is not being replayed.
  const [replayCount, setReplayCount] = useState<number | null>(null);
  const isReplaying = isOver && replayCount !== null;
  if (!isOver && replayCount !== null) setReplayCount(null);
  const lastTurn = lastStep === undefined ? undefined : steps[lastStep];
  const shownSteps = useMemo(
    () =>
      isReplaying && lastTurn !== undefined
        ? replaySteps(stepsOrder, lastTurn, replayCount)
        : steps,
    [isReplaying, lastTurn, replayCount, stepsOrder, steps]
  );
  const shownLastStep = isReplaying ? stepsOrder[replayCount - 1] : lastStep;
  const isEndShown = !isReplaying || replayCount === stepsOrder.length;
  // The cells of the winning line in the order it is drawn.
  const winOrder = useMemo(
    () => new Map(Object.keys(winState?.locations ?? {}).map((key, index) => [Number(key), index])),
    [winState]
  );

  // Phones keep the width for the cells.
  const hasCoordinates = useMediaQuery('(min-width: 640px)') && boardSize > 3;
  const gutter = hasCoordinates ? COORDINATES_SIZE : 0;
  const center = Math.floor(boardSize / 2) * (boardSize + 1);
  const { cursor, gridProps } = useGridNavigation(boardSize, boardSize, center);

  const { ref, size } = useFitBoard(
    useCallback(
      (width, height) => {
        const column = (width - gutter - boardSize - 1) / boardSize;
        const row = (height - gutter - boardSize - 1) / boardSize;
        return Math.max(MIN_CARO_CELL_SIZE, Math.min(column, row, MAX_CARO_BOARD_SIZE));
      },
      [boardSize, gutter]
    )
  );

  // Reads the latest state at click time so the callback stays stable and memoized cells skip renders.
  const onMove = useCallback(
    (location: number) => {
      const { metadata, steps, turn, winState, isBlindForceOver, fn } = useCaroStore.getState();
      const isOver = winState != undefined || isBlindForceOver;
      const isOccupied = steps[location] != undefined;
      const isBlocked = isOver || shouldDisableBoard;

      if (metadata.gameType == 'blind' && isOccupied && !isBlocked)
        fn.countNumberOfBlindError(turn);

      const canMove = !isBlocked && (metadata.isOverride ? steps[location] != turn : !isOccupied);
      if (canMove) {
        // Two players on one device hear their own stone sound; otherwise this is always "you".
        const isSecond = metadata.playMode == 'offline' && turn == 1;
        soundtrack.play({ type: isSecond ? TSound.PLACE_OPPONENT : TSound.PLACE });
        move(location);
      } else soundtrack.play({ type: TSound.ERROR });
    },
    [move, shouldDisableBoard]
  );

  const locations = useMemo(() => {
    return Array.from({ length: boardSize * boardSize }, (_, index) => index);
  }, [boardSize]);

  useEffect(() => {
    if (errorCount > 0 && gameType == 'blind') {
      const el = caroRef.current;
      if (!el) return;

      el.classList.remove('shake-animation');
      void el.offsetWidth;
      el.classList.add('shake-animation');

      const handle = () => el.classList.remove('shake-animation');
      el.addEventListener('animationend', handle);
      return () => el.removeEventListener('animationend', handle);
    }
  }, [errorCount, gameType]);

  const isWin = winState != undefined || isBlindForceOver;
  // When the board scrolls, keep the latest move (or the centre of a new board) on screen.
  useKeepCellInView(scrollRef, size, boardSize, shownLastStep);

  return (
    <div {...props} className={cn('flex flex-col gap-3', props.className)}>
      <HeaderConfig />
      {/* The board is absolutely positioned so it never stretches the measured container:
          otherwise a board taller than the viewport makes the container grow, the next
          measurement keeps the oversized cells, and the bottom rows stay off screen. */}
      <div ref={ref} className="relative min-h-72 min-w-0 flex-1 overflow-hidden">
        {/* `m-auto` centres a board that fits; one that does not starts at the edge and scrolls
            (centring with justify-center would clip its top-left corner). */}
        <div ref={scrollRef} className="absolute inset-0 flex overflow-auto">
          {size > 0 && (
            <div
              className="relative m-auto shrink-0"
              style={{ paddingLeft: gutter, paddingTop: gutter }}
            >
              {hasCoordinates && <CaroCoordinates boardSize={boardSize} cellSize={size} />}
              <div
                ref={caroRef}
                {...gridProps}
                style={{
                  width: boardSize * size + boardSize + 1,
                  height: boardSize * size + boardSize + 1,
                }}
                className="flex flex-wrap gap-px overflow-hidden rounded-lg border border-board-line bg-board-line shadow-sm"
              >
                {locations.map((location) => {
                  const _turn = shownSteps[location];
                  const _winTypes = isEndShown ? winState?.locations?.[location] : undefined;
                  const isCurrent = shownLastStep === location;

                  return (
                    <CaroCell
                      key={location}
                      location={location}
                      boardSize={boardSize}
                      size={size}
                      turn={_turn}
                      winTypes={_winTypes}
                      winOrder={winOrder.get(location)}
                      isTabStop={cursor === location}
                      gameType={gameType}
                      isCurrent={isCurrent}
                      isWin={isWin}
                      isBlindForceOver={isBlindForceOver}
                      shouldDisableBoard={shouldDisableBoard}
                      onMove={onMove}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
        {isOver && !isReplaying && size > 0 && (
          <CaroGameOver
            message={playerText}
            outcome={outcome}
            onNewGame={() => reset()}
            onReplay={() => setReplayCount(stepsOrder.length)}
          />
        )}
      </div>
      {isReplaying && (
        <CaroReplayBar
          count={replayCount}
          total={stepsOrder.length}
          onChange={setReplayCount}
          onClose={() => setReplayCount(null)}
        />
      )}
    </div>
  );
}
