import { CARO_PIECE_STYLES } from 'src/configs/caroPieces.config';
import { cn } from 'src/lib/utils';
import type { TCaroPieceStyle, TTurn } from 'src/types/caro.type';

type TProps = {
  pieceStyle: TCaroPieceStyle;
  turn: TTurn;
  /** Sizes the piece: a letter follows the font size, a disc or an icon needs a width and height. */
  className?: string;
};

/** One player's piece in the chosen style, in that player's colour. */
export default function CaroPiece({ pieceStyle, turn, className }: TProps) {
  const piece = CARO_PIECE_STYLES[pieceStyle][turn];
  const color = turn == 0 ? 'text-player-1' : 'text-player-2';

  if (piece.kind == 'letter')
    return (
      <span
        aria-hidden
        className={cn('flex items-center justify-center leading-none font-bold', color, className)}
      >
        {piece.letter}
      </span>
    );
  if (piece.kind == 'disc')
    return (
      <span
        aria-hidden
        className={cn(
          'rounded-full shadow-sm',
          turn == 0 ? 'bg-player-1' : 'bg-player-2',
          className
        )}
      />
    );
  const Icon = piece.icon;
  return (
    <Icon
      aria-hidden
      strokeWidth={2.5}
      fill={piece.filled ? 'currentColor' : 'none'}
      className={cn(color, className)}
    />
  );
}
