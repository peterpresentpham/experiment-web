import { useMessages } from 'src/i18n/client';
import { blocksMessages } from 'src/i18n/messages/blocks/client';
import { blocksLevel } from 'src/services/blocks/game.utils';
import { useBlocksStore } from 'src/states/blocks.state';

/** The numbers of the game: one line on phones, large figures beside the board on wide screens. */
export default function BlocksStats() {
  const { labels } = useMessages(blocksMessages);
  const { game, bestScore } = useBlocksStore();
  const items = [
    { label: labels.score, value: game.score },
    { label: labels.best, value: bestScore },
    { label: labels.lines, value: game.lines },
    { label: labels.level, value: blocksLevel(game.lines) },
  ];

  return (
    <dl className="flex w-full justify-between gap-2 lg:grid lg:grid-cols-2">
      {items.map(({ label, value }) => (
        <div
          key={label}
          className="flex items-baseline gap-1 lg:flex-col-reverse lg:items-start lg:rounded-lg lg:bg-secondary lg:p-3"
        >
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="font-semibold tabular-nums lg:text-2xl">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
