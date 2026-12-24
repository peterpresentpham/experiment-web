'use client';

import { Trophy } from 'lucide-react';
import { TNavId } from 'src/configs/navigation';
import useSavedGames from 'src/hooks/useSavedGames';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';

/** The best score saved in this browser, for the games that keep one. */
export default function GameRecord({ id }: { id: TNavId }) {
  const records: Partial<Record<TNavId, number>> = useSavedGames().records;
  const { home } = useMessages(commonMessages);
  const record = records[id];
  if (!record) return null;

  return (
    <span className="flex items-center gap-1 text-sm whitespace-nowrap text-muted-foreground tabular-nums">
      <Trophy className="size-4" aria-hidden />
      {home.record(record)}
    </span>
  );
}
