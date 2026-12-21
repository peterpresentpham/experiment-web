'use client';

import { useDraggable, useDroppable } from '@dnd-kit/core';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { cn } from 'src/lib/utils';
import { TPlace } from 'src/services/mermaid/page-outline';
import { TMermaidTab } from 'src/types/mermaid.type';
import PageActions from './PageActions';

type TProps = {
  tab: TMermaidTab;
  name: string;
  nameOf: (tab: TMermaidTab) => string;
  /** Levels shown from here: the first row of a group is drawn at the left edge. */
  indent: number;
  isActive: boolean;
  hasChildren: boolean;
  isCollapsed: boolean;
  /** Where the dragged page would land, when it is over this row. */
  drop: TPlace | null;
  onToggle: () => void;
  onSelect: () => void;
  onRename: (name: string) => void;
  onAddSub: () => void;
  onRemove: () => void;
};

/** A page of the outline: dragged by itself, and a place to drop another page. */
export default function PageTreeRow({ tab, name, indent, drop, ...props }: TProps) {
  const text = useMessages(mermaidMessages).pages;
  const [draft, setDraft] = useState<string | null>(null);
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({
    id: tab.id,
    disabled: draft !== null,
  });
  const { setNodeRef: setDropRef } = useDroppable({ id: tab.id });

  function finish(keep: boolean) {
    if (keep && draft !== null) props.onRename(draft);
    setDraft(null);
  }

  return (
    <li
      ref={setDropRef}
      role="none"
      className={cn(
        'relative rounded-md',
        drop === 'inside' && 'bg-primary/10 ring-2 ring-primary',
        isDragging && 'opacity-40'
      )}
    >
      {(drop === 'before' || drop === 'after') && (
        <span
          aria-hidden
          style={{ left: `${0.5 + indent}rem` }}
          className={cn(
            'pointer-events-none absolute right-1 z-10 h-0.5 rounded bg-primary',
            drop === 'before' ? '-top-px' : '-bottom-px'
          )}
        />
      )}
      <div
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        role="treeitem"
        aria-selected={props.isActive}
        aria-expanded={props.hasChildren ? !props.isCollapsed : undefined}
        style={{ paddingLeft: `${0.25 + indent}rem` }}
        className={cn(
          'flex h-8 cursor-grab items-center gap-0.5 rounded-md pr-0.5 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing',
          props.isActive ? 'bg-accent text-accent-foreground' : 'hover:bg-muted'
        )}
      >
        {props.hasChildren ? (
          <button
            type="button"
            aria-label={text.toggle(name)}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={props.onToggle}
            className="rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
          >
            {props.isCollapsed ? (
              <ChevronRight className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </button>
        ) : (
          <span className="w-4.5 shrink-0" />
        )}
        {draft === null ? (
          <button
            type="button"
            title={name}
            onClick={props.onSelect}
            onDoubleClick={() => setDraft(name)}
            className={cn(
              'min-w-0 flex-1 cursor-[inherit] truncate py-1 text-left outline-none focus-visible:underline',
              (tab.level ?? 0) === 0 && 'font-semibold'
            )}
          >
            {name}
          </button>
        ) : (
          <input
            autoFocus
            aria-label={text.rename}
            value={draft}
            onPointerDown={(event) => event.stopPropagation()}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === 'Enter') finish(true);
              else if (event.key === 'Escape') finish(false);
            }}
            onFocus={(event) => event.target.select()}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={() => finish(true)}
            className="min-w-0 flex-1 rounded bg-background px-1.5 py-0.5 text-foreground outline-none"
          />
        )}
        <PageActions
          tab={tab}
          name={name}
          nameOf={props.nameOf}
          onAddSub={props.onAddSub}
          onRename={() => setDraft(name)}
          onRemove={props.onRemove}
        />
      </div>
    </li>
  );
}
