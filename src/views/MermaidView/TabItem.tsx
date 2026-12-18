'use client';

import { useSortable } from '@dnd-kit/sortable';
import { Pencil, X } from 'lucide-react';
import { KeyboardEvent, useState } from 'react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { cn } from 'src/lib/utils';

type TProps = {
  id: string;
  name: string;
  isActive: boolean;
  onSelect: () => void;
  onRename: (name: string) => void;
  onClose: () => void;
  /** Moves the tab one place to the left or the right. */
  onMove: (step: -1 | 1) => void;
};

export default function TabItem(props: TProps) {
  const { id, name, isActive, onSelect } = props;
  const { pages } = useMessages(mermaidMessages);
  const [draft, setDraft] = useState<string | null>(null);

  const { setNodeRef, listeners, transform, transition, isDragging } = useSortable({
    id,
    disabled: draft !== null,
  });

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'F2') return setDraft(name);
    if (!event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
    // Browsers on Windows go back a page with it.
    event.preventDefault();
    props.onMove(event.key === 'ArrowLeft' ? -1 : 1);
    // Changing places can take the focus away, and the next press would go nowhere.
    const button = event.currentTarget;
    requestAnimationFrame(() => button.focus());
  }

  function finish(keep: boolean) {
    if (keep && draft !== null) props.onRename(draft);
    setDraft(null);
  }

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      // Along the bar only.
      style={{ transform: transform ? `translateX(${transform.x}px)` : undefined, transition }}
      className={cn(
        'flex h-7 shrink-0 items-center rounded-md border text-xs',
        isActive ? 'border-primary/50 bg-accent text-accent-foreground' : 'bg-card',
        isDragging && 'relative z-10 cursor-grabbing shadow-md'
      )}
    >
      {draft === null ? (
        <button
          type="button"
          role="tab"
          aria-selected={isActive}
          title={pages.tabHint}
          onClick={onSelect}
          onDoubleClick={() => setDraft(name)}
          onKeyDown={onKeyDown}
          className="max-w-48 cursor-[inherit] truncate px-2.5 font-medium outline-none focus-visible:underline"
        >
          {name}
        </button>
      ) : (
        <input
          autoFocus
          aria-label={pages.rename}
          value={draft}
          size={Math.max(draft.length, 6)}
          onFocus={(event) => event.target.select()}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => finish(true)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') finish(true);
            else if (event.key === 'Escape') finish(false);
          }}
          className="mx-1 rounded bg-background px-1.5 text-foreground outline-none"
        />
      )}
      {isActive && draft === null && (
        <button
          type="button"
          aria-label={pages.rename}
          title={pages.rename}
          onClick={() => setDraft(name)}
          className="mr-0.5 rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
        >
          <Pencil className="size-3" />
        </button>
      )}
      {isActive && (
        <button
          type="button"
          aria-label={pages.close(name)}
          title={pages.close(name)}
          onClick={props.onClose}
          className="mr-1 rounded p-0.5 hover:bg-background"
        >
          <X className="size-3" />
        </button>
      )}
    </div>
  );
}
