import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';

type TProps = {
  /** How the game ended, e.g. "You win". */
  message: string;
  onNewGame: () => void;
};

/**
 * Covers the visible part of the board once the game is over: the board is dimmed and a new game
 * is one click away in its middle. Clicks and scrolling pass through everywhere but the card, so
 * the final position, winning line included, can still be looked over.
 */
export default function CaroGameOver({ message, onNewGame }: TProps) {
  const { actions } = useMessages(commonMessages);

  return (
    <div className="pointer-events-none absolute inset-0 flex animate-in items-center justify-center bg-background/60 p-4 duration-300 fade-in">
      <div
        role="status"
        className="pointer-events-auto flex animate-in flex-col items-center gap-3 rounded-xl border bg-card px-6 py-4 text-center shadow-lg duration-300 zoom-in-95"
      >
        <p className="font-semibold">{message}</p>
        <Button autoFocus onClick={onNewGame}>
          {actions.newGame}
        </Button>
      </div>
    </div>
  );
}
