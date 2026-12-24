import { cn } from 'src/lib/utils';
import { TCaroWin, TTurn } from 'src/types/caro.type';

interface TProps {
  turn?: TTurn;
  winTypes?: Partial<{ [type in TCaroWin]: boolean }>;
  /** Place of the cell in the winning line, so that the line is drawn from one end to the other. */
  order?: number;
}

const LINES: Array<{ type: TCaroWin; className: string }> = [
  { type: 'horizontal', className: 'w-[calc(100%+1px)]' },
  { type: 'vertical', className: 'w-[calc(100%+1px)] rotate-90' },
  { type: 'leftDiagonal', className: 'w-[calc(142%+1px)] rotate-45' },
  { type: 'rightDiagonal', className: 'w-[calc(142%+1px)] -rotate-45' },
];

export default function GameWinLines({ turn, winTypes, order = 0 }: TProps) {
  if (!winTypes) return null;

  return LINES.filter(({ type }) => winTypes[type]).map(({ type, className }) => (
    <span
      key={type}
      aria-hidden
      style={{ animationDelay: `${order * 70}ms` }}
      className={cn(
        'pointer-events-none absolute top-1/2 left-1/2 z-10 h-1 origin-center -translate-1/2 animate-in duration-200 fill-mode-both fade-in',
        turn == 0 ? 'bg-player-1' : 'bg-player-2',
        className
      )}
    />
  ));
}
