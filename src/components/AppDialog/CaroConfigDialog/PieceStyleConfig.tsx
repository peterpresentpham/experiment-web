import { TitleContainer } from 'src/components/box/TitleBox';
import CaroPiece from 'src/components/games/CaroPiece';
import { Button } from 'src/components/shadcn/button';
import { CARO_PIECE_STYLES } from 'src/configs/caroPieces.config';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { cn } from 'src/lib/utils';
import { useCaroPiecesStore } from 'src/states/caro-pieces.state';
import type { TCaroPieceStyle } from 'src/types/caro.type';

const STYLES = Object.keys(CARO_PIECE_STYLES) as Array<TCaroPieceStyle>;

/**
 * The piece style. Unlike the game settings it applies at once, without Save: it changes only
 * how this device draws the board, never the game.
 */
export default function PieceStyleConfig() {
  const pieceStyle = useCaroPiecesStore((state) => state.pieceStyle);
  const setPieceStyle = useCaroPiecesStore((state) => state.fn.setPieceStyle);
  const { config: text } = useMessages(caroMessages);

  return (
    <TitleContainer className="mt-2" title={text.pieces}>
      {STYLES.map((style) => (
        <Button
          key={style}
          type="button"
          // Outlined even when picked: the pieces keep the player colours they have on the board.
          variant="outline"
          aria-pressed={pieceStyle == style}
          aria-label={text.pieceStyles[style]}
          title={text.pieceStyles[style]}
          onClick={() => setPieceStyle(style)}
          className={cn(
            'gap-1 text-lg',
            pieceStyle == style && 'border-primary ring-2 ring-primary/40'
          )}
        >
          <CaroPiece pieceStyle={style} turn={0} className="size-4.5" />
          <CaroPiece pieceStyle={style} turn={1} className="size-4.5" />
        </Button>
      ))}
    </TitleContainer>
  );
}
