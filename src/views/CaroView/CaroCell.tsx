'use client';

import { ComponentProps, memo, useMemo } from 'react';
import CaroPiece from 'src/components/games/CaroPiece';
import GameWinLines from 'src/components/games/GameWinLines';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { cn } from 'src/lib/utils';
import { isStarPoint } from 'src/services/caro-replay.utils';
import { useCaroPiecesStore } from 'src/states/caro-pieces.state';
import { TCaroGame, TTurn, TWinState } from 'src/types/caro.type';

interface TCaroCellProps extends ComponentProps<'div'> {
  location: number;
  boardSize: number;
  size: number;
  turn: TTurn | undefined;
  winTypes: TWinState['locations'][number] | undefined;
  winOrder: number | undefined;
  gameType: TCaroGame;
  isTabStop: boolean;
  isCurrent: boolean;
  isWin: boolean;
  isBlindForceOver: boolean;
  shouldDisableBoard: boolean;
  onMove: (location: number) => void;
}

function CaroCell(params: TCaroCellProps) {
  const {
    location,
    boardSize,
    size,
    turn,
    winTypes,
    winOrder,
    gameType,
    isTabStop,
    isCurrent,
    isWin,
    isBlindForceOver,
    shouldDisableBoard,
    onMove,
    ...props
  } = params;
  const { cell: cellLabel } = useMessages(caroMessages);
  const pieceStyle = useCaroPiecesStore((state) => state.pieceStyle);
  const icon = useMemo(() => {
    // In blind mode, only show icon if game is over or it's the last move
    if (gameType === 'blind' && !isWin && !isCurrent) {
      return '';
    }

    if (turn === 0) return 'x';
    if (turn === 1) return 'o';
    return '';
  }, [gameType, isWin, isCurrent, turn]);

  const cellClassName = useMemo(() => {
    const baseClasses =
      'relative flex items-center justify-center bg-board transition-colors duration-200 outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset';

    // Player 0 (X) styling
    if (turn === 0) {
      return cn(
        baseClasses,
        'font-bold text-player-1',
        winTypes && 'bg-player-1/15',
        gameType === 'normal' ? 'hover:bg-player-1/20!' : 'hover:bg-background/60',
        isCurrent && 'bg-player-1/20!'
      );
    }

    // Player 1 (O) styling
    if (turn === 1) {
      return cn(
        baseClasses,
        'font-bold text-player-2',
        winTypes && 'bg-player-2/15',
        gameType === 'normal' ? 'hover:bg-player-2/20!' : 'hover:bg-background/60',
        isCurrent && 'bg-player-2/20!'
      );
    }

    // Empty cell styling
    return cn(
      baseClasses,
      isWin || isBlindForceOver || shouldDisableBoard
        ? 'cursor-default'
        : 'cursor-pointer hover:bg-accent'
    );
  }, [turn, winTypes, gameType, isCurrent, isWin, isBlindForceOver, shouldDisableBoard]);

  return (
    <div
      {...props}
      role="button"
      data-cell={location}
      tabIndex={isTabStop ? 0 : -1}
      aria-label={cellLabel(
        Math.floor(location / boardSize) + 1,
        (location % boardSize) + 1,
        icon?.toUpperCase()
      )}
      aria-disabled={shouldDisableBoard || isWin || undefined}
      className={cellClassName}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.7,
      }}
      onClick={() => onMove(location)}
    >
      {turn == undefined && isStarPoint(location, boardSize) && (
        <span aria-hidden className="size-1.5 rounded-full bg-board-line" />
      )}
      {icon && turn != undefined && (
        <span
          key={icon}
          className="flex h-full w-full animate-in items-center justify-center duration-200 zoom-in-50 fade-in"
        >
          <CaroPiece pieceStyle={pieceStyle} turn={turn} className="size-3/5" />
        </span>
      )}
      <GameWinLines turn={turn} winTypes={winTypes} order={winOrder} />
    </div>
  );
}

export default memo(CaroCell);
