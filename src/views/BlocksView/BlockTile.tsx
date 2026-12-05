import { cn } from 'src/lib/utils';
import { TBlockKind } from 'src/types/blocks.type';

const COLORS: Record<TBlockKind, string> = {
  I: 'fill-teal-500 stroke-teal-500',
  O: 'fill-amber-400 stroke-amber-400',
  T: 'fill-violet-500 stroke-violet-500',
  S: 'fill-lime-500 stroke-lime-500',
  Z: 'fill-rose-500 stroke-rose-500',
  J: 'fill-indigo-500 stroke-indigo-500',
  L: 'fill-orange-500 stroke-orange-500',
};

type TProps = {
  x: number;
  y: number;
  kind: TBlockKind;
  /** Drawn as an outline: where the piece in play would land. */
  isGhost?: boolean;
  testId?: string;
};

export default function BlockTile({ x, y, kind, isGhost = false, testId }: TProps) {
  return (
    <rect
      data-testid={testId}
      x={x + 0.06}
      y={y + 0.06}
      width={0.88}
      height={0.88}
      rx={0.16}
      strokeWidth={isGhost ? 0.08 : 0}
      className={cn(COLORS[kind], isGhost && 'fill-transparent opacity-70')}
    />
  );
}
