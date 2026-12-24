import { memo } from 'react';
import { pikachuPieceSrc } from 'src/configs/pikachu.constance';
import { useMessages } from 'src/i18n/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { cn } from 'src/lib/utils';
import { TPikachuImg } from 'src/types/pikachu.type';

type TProps = {
  row: number;
  column: number;
  size: number;
  value: number;
  imgType: TPikachuImg;
  /** Position on the board, counted row by row from 0. */
  index: number;
  isTabStop: boolean;
  isSelected: boolean;
  /** Part of a pair that was just found. */
  isMatched: boolean;
  onPieceClick: (row: number, column: number) => void;
};

// Memoized so a click only re-renders the cells whose props actually changed.
function PikachuCell(props: TProps) {
  const { row, column, size, value, imgType, index, isTabStop, isSelected, isMatched } = props;
  const { onPieceClick } = props;
  const hasPiece = value > 0;
  const { piece, emptyCell } = useMessages(pikachuMessages);

  return (
    <div
      role="button"
      data-cell={index}
      tabIndex={isTabStop ? 0 : -1}
      aria-label={hasPiece ? piece(value, row, column) : emptyCell(row, column)}
      aria-pressed={hasPiece ? isSelected : undefined}
      aria-disabled={!hasPiece || undefined}
      style={{ width: size - 1, height: size - 1 }}
      className={cn(
        'relative overflow-hidden rounded-md border outline-none focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-ring',
        hasPiece
          ? 'cursor-pointer bg-card shadow-xs transition-transform duration-150 hover:z-10 hover:-translate-y-px hover:scale-105 active:scale-95'
          : 'border-none',
        isSelected && 'z-10 scale-105 ring-2 ring-primary',
        isMatched && 'scale-110 bg-success/25 ring-success'
      )}
      onClick={() => onPieceClick(row, column)}
    >
      {hasPiece && (
        <img
          src={pikachuPieceSrc(imgType, value)}
          alt=""
          draggable={false}
          decoding="async"
          className="h-full w-full animate-in object-contain p-0.5 drop-shadow-sm duration-200 zoom-in-75 fade-in"
        />
      )}
    </div>
  );
}

export default memo(PikachuCell);
