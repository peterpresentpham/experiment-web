'use client';

import { useSortable } from '@dnd-kit/sortable';
import { ChevronDown, Pencil, X } from 'lucide-react';
import { KeyboardEvent, ReactNode, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from 'src/components/shadcn/popover';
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
  /** The group's own page, when the tab shows one of the pages under it. */
  parentName?: string;
  /** Pages under it, listed by `menu` when there are some. */
  childCount: number;
  /** The pages of the group; `close` closes the menu. */
  menu: (close: () => void) => ReactNode;
};

export default function TabItem(props: TProps) {
  const { id, name, isActive, onSelect, parentName, childCount } = props;
  const { pages } = useMessages(mermaidMessages);
  const [draft, setDraft] = useState<string | null>(null);
  const [isMenuOpen, setMenuOpen] = useState(false);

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
          className="max-w-64 cursor-[inherit] truncate px-2.5 font-medium outline-none focus-visible:underline"
        >
          {parentName && <span className="font-normal opacity-60">{parentName} › </span>}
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
      {childCount > 0 && draft === null && (
        <Popover open={isMenuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger
            aria-label={pages.subpages(parentName ?? name, childCount)}
            title={pages.subpages(parentName ?? name, childCount)}
            // The bar drags tabs by the pointer: the menu opens without moving the tab.
            onPointerDown={(event) => event.stopPropagation()}
            className="mr-0.5 flex h-5 items-center gap-0.5 rounded border bg-background/60 px-1.5 text-[11px] text-muted-foreground hover:bg-background hover:text-foreground data-[state=open]:bg-background"
          >
            {childCount}
            <ChevronDown className="size-3.5" />
          </PopoverTrigger>
          <PopoverContent side="top" align="start" className="flex max-h-[70dvh] w-96 flex-col p-0">
            {props.menu(() => setMenuOpen(false))}
          </PopoverContent>
        </Popover>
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
