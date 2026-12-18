'use client';

import { CircleAlert, CircleCheck, LoaderCircle, TriangleAlert } from 'lucide-react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TSaveState } from 'src/services/mermaid/save-state';
import { cn } from 'src/lib/utils';

type TProps = {
  state: TSaveState;
  isUnsaved: boolean;
  fileName: string | null;
};

const TONES = {
  good: 'border-green-600/30 bg-green-600/10 text-green-700 dark:text-green-400',
  busy: 'border-border bg-muted text-muted-foreground',
  warning: 'border-amber-600/40 bg-amber-500/15 text-amber-800 dark:text-amber-300',
  bad: 'border-destructive/40 bg-destructive/10 text-destructive',
};

/** Tells at a glance whether the pages are in a file. */
export default function SaveStatus({ state, isUnsaved, fileName }: TProps) {
  const { save } = useMessages(mermaidMessages).pages;
  if (state == 'empty') return null;

  const name = fileName ?? '';
  const changed = fileName ? save.changed(name) : save.unsaved;
  const [tone, label] = {
    unsaved: ['warning', changed] as const,
    opened: ['good', save.opened(name)] as const,
    downloaded: ['good', save.downloaded(name)] as const,
    saving: ['busy', save.saving] as const,
    saved: ['good', save.saved(name)] as const,
    failed: ['bad', save.failed(name)] as const,
    needsAccess: ['warning', isUnsaved ? changed : save.detached(name)] as const,
    conflict: ['bad', changed] as const,
  }[state];
  const Icon = { good: CircleCheck, busy: LoaderCircle, warning: CircleAlert, bad: TriangleAlert }[
    tone
  ];

  return (
    <span
      role="status"
      title={label}
      className={cn(
        'flex h-7 min-w-0 items-center gap-1.5 rounded-md border px-2 text-xs font-medium',
        TONES[tone]
      )}
    >
      <Icon size={14} aria-hidden className={cn('shrink-0', tone == 'busy' && 'animate-spin')} />
      <span className="truncate">{label}</span>
    </span>
  );
}
