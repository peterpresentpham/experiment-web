import { ReactNode } from 'react';
import { TTurn } from 'src/types/caro.type';
import { cn } from 'src/lib/utils';
import { TGameTone } from './GameOverlay';

type TProps = {
  /** The full sentence, announced to assistive tech. */
  text: string;
  /** A shorter visible text; `text` is then only announced. */
  label?: string;
  turn?: TTurn;
  /** Shown instead of the turn dot, e.g. the side's piece. */
  marker?: ReactNode;
  /** How the game ended; set once it is over. */
  tone?: TGameTone;
};

const TONES = {
  win: 'border-transparent bg-success/15 text-success',
  lose: 'border-transparent bg-destructive/15 text-destructive',
  draw: 'border-transparent bg-info/15 text-info',
};

// Announces whose turn it is, and the final result, to assistive tech.
export default function GameStatus({ text, label, turn, marker, tone }: TProps) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium',
        tone ? TONES[tone] : 'bg-secondary text-foreground'
      )}
    >
      {!tone && marker}
      {!tone && !marker && turn != undefined && (
        <span
          aria-hidden
          className={cn('size-2.5 rounded-full', turn == 0 ? 'bg-player-1' : 'bg-player-2')}
        />
      )}
      {label ? (
        <>
          <span aria-hidden>{label}</span>
          <span className="sr-only">{text}</span>
        </>
      ) : (
        text
      )}
    </p>
  );
}
