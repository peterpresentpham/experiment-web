import { Frown, Handshake, Trophy } from 'lucide-react';
import { ReactNode } from 'react';
import { Button } from 'src/components/shadcn/button';
import { cn } from 'src/lib/utils';

export type TGameTone = 'win' | 'lose' | 'draw';

type TProps = {
  message: ReactNode;
  /** How the game ended. Set it only for a result: the message is then announced. */
  tone?: TGameTone;
  /** More about the result, such as the score. */
  detail?: ReactNode;
  /** Shown as a small celebration, e.g. "New best score!". */
  highlight?: string;
  action: string;
  onAction: () => void;
  /** Focuses the action, for games not played with the keyboard. */
  autoFocus?: boolean;
  /** Leaves the board in sight for a moment first, for a result that is drawn on it. */
  isDelayed?: boolean;
  /** More controls, between the message and the action. */
  children?: ReactNode;
  /** A second action beside the main one. */
  extra?: ReactNode;
};

const TONES = {
  win: { icon: Trophy, className: 'bg-success/15 text-success' },
  lose: { icon: Frown, className: 'bg-destructive/15 text-destructive' },
  draw: { icon: Handshake, className: 'bg-info/15 text-info' },
};

/**
 * The card in the middle of a board before, between and after games. Clicks and scrolling pass
 * through everywhere but the card, so the final position can still be looked over.
 */
export default function GameOverlay(props: TProps) {
  const { message, tone, detail, highlight, action, onAction, autoFocus, children, extra } = props;
  const { isDelayed } = props;
  const result = tone && TONES[tone];
  const Icon = result?.icon;

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 z-20 flex animate-in items-center justify-center bg-background/40 p-3 duration-300 fade-in',
        isDelayed && 'delay-1000 fill-mode-both'
      )}
    >
      <div className="pointer-events-auto flex max-h-full max-w-full animate-in flex-col items-center gap-3 overflow-y-auto rounded-xl border bg-card px-5 py-4 text-center shadow-lg duration-300 zoom-in-95">
        {Icon && (
          <span aria-hidden className={cn('rounded-full p-2.5', result.className)}>
            <Icon className="size-6" />
          </span>
        )}
        <div role={tone ? 'status' : undefined} className="flex flex-col gap-1">
          <p className="font-semibold">{message}</p>
          {detail && <p className="text-sm text-muted-foreground">{detail}</p>}
          {highlight && <p className="text-sm font-semibold text-primary">{highlight}</p>}
        </div>
        {children}
        <div className="flex flex-wrap justify-center gap-2">
          <Button autoFocus={autoFocus} onClick={onAction}>
            {action}
          </Button>
          {extra}
        </div>
      </div>
    </div>
  );
}
