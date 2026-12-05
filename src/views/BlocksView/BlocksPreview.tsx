import { pieceCells, pieceSize } from 'src/services/blocks/pieces.utils';
import { TBlockKind } from 'src/types/blocks.type';
import { cn } from 'src/lib/utils';
import BlockTile from './BlockTile';

type TProps = {
  title: string;
  /** The pieces shown, top first. */
  kinds: TBlockKind[];
  /** Describes the content to assistive tech. */
  label: string;
  isDimmed?: boolean;
};

export default function BlocksPreview({ title, kinds, label, isDimmed = false }: TProps) {
  return (
    <section
      aria-label={label}
      className="flex w-16 shrink-0 flex-col items-center gap-2 rounded-lg border bg-card p-2 sm:w-24 lg:w-28"
    >
      <h2 className="text-xs font-medium text-muted-foreground">{title}</h2>
      {kinds.map((kind, index) => {
        const cells = pieceCells(kind, 0);
        const top = Math.min(...cells.map((cell) => cell.y));
        const width = pieceSize(kind);
        return (
          <svg
            key={index}
            // Centred in a 4 x 2 frame, whatever the size of the piece.
            viewBox={`${(width - 4) / 2} ${top} 4 2`}
            className={cn('w-full', isDimmed && 'opacity-40')}
            aria-hidden
          >
            {cells.map(({ x, y }) => (
              <BlockTile key={`${x}:${y}`} kind={kind} x={x} y={y} />
            ))}
          </svg>
        );
      })}
    </section>
  );
}
