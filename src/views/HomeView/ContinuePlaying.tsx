'use client';

import { Play } from 'lucide-react';
import Link from 'src/components/AppLink';
import { NAV_ITEMS } from 'src/configs/navigation';
import useSavedGames from 'src/hooks/useSavedGames';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { formatClock } from 'src/services';
import type { TGameInProgress } from 'src/services/saved-games.utils';

/** Games left unfinished in this browser. Shows nothing when there are none. */
export default function ContinuePlaying() {
  const { inProgress } = useSavedGames();
  const { home, nav } = useMessages(commonMessages);
  if (inProgress.length === 0) return null;

  function describe({ kind, value }: TGameInProgress['detail']) {
    if (kind === 'time') return home.saved.time(formatClock(value));
    return home.saved[kind](value);
  }

  return (
    <section aria-labelledby="continue-heading" className="flex flex-col gap-4">
      <h2 id="continue-heading" className="text-xl font-semibold tracking-tight">
        {home.continue}
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {inProgress.map(({ id, detail }) => {
          const { href, icon: Icon } = NAV_ITEMS.find((item) => item.id === id)!;
          return (
            <li key={id}>
              <Link
                href={href}
                className="flex items-center gap-3 rounded-xl border bg-card p-3 transition-colors outline-none hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring"
              >
                <span className="rounded-lg bg-accent p-2.5 text-accent-foreground">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium">{nav[id].title}</span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {describe(detail)}
                  </span>
                </span>
                <Play className="size-5 text-primary" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
