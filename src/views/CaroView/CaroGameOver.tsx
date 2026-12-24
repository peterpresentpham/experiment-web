import GameOverlay, { TGameTone } from 'src/components/games/GameOverlay';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { commonMessages } from 'src/i18n/messages/common/client';

type TProps = {
  /** How the game ended, e.g. "You win". */
  message: string;
  outcome?: TGameTone;
  onNewGame: () => void;
  /** Goes through the game again, move by move. */
  onReplay: () => void;
};

/** Covers the visible part of the board once the game is over, with what to do next. */
export default function CaroGameOver({ message, outcome = 'win', onNewGame, onReplay }: TProps) {
  const { actions } = useMessages(commonMessages);
  const { replay } = useMessages(caroMessages);

  return (
    <GameOverlay
      tone={outcome}
      message={message}
      action={actions.newGame}
      onAction={onNewGame}
      autoFocus
      isDelayed
      extra={
        <Button variant="outline" onClick={onReplay}>
          {replay.open}
        </Button>
      }
    />
  );
}
