'use client';

import {
  DndContext,
  DragEndEvent,
  DragMoveEvent,
  DragOverlay,
  pointerWithin,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { ReactNode, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { branchEnd, placeBranch, TPlace } from 'src/services/mermaid/page-outline';
import { useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';
import PageTreeRow from './PageTreeRow';

type TProps = {
  /** A run of pages of the outline: all of them, or a page and the pages under it. */
  pages: TMermaidTab[];
  nameOf: (tab: TMermaidTab) => string;
  onSelect: (id: string) => void;
  onAddSub: (parentId: string) => void;
  onRemove: (tab: TMermaidTab) => void;
  footer?: ReactNode;
};

type TDrop = { id: string; place: TPlace };

const levelOf = (tab: TMermaidTab) => tab.level ?? 0;

/** Rows past this share of their height from an edge put the page before or after them. */
const EDGE = 0.28;

/** The pages as a tree: a page dragged onto another goes before, after or inside it. */
export default function PageTree({ pages, nameOf, onSelect, onAddSub, onRemove, footer }: TProps) {
  const text = useMessages(mermaidMessages).pages;
  const tabs = useMermaidStore((state) => state.tabs);
  const activeId = useMermaidStore((state) => state.activeId);
  const { placeTab, renameTab } = useMermaidStore((state) => state.fn);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [drop, setDrop] = useState<TDrop | null>(null);
  const [dragged, setDragged] = useState<TMermaidTab | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const base = pages.length ? levelOf(pages[0]) : 0;

  // Rows under a collapsed page are left out.
  const rows: { tab: TMermaidTab; hasChildren: boolean }[] = [];
  for (let index = 0; index < pages.length; index++) {
    const end = branchEnd(pages, index);
    rows.push({ tab: pages[index], hasChildren: end > index + 1 });
    if (collapsed.includes(pages[index].id)) index = end - 1;
  }

  /** Where the page would land, from how far down the row the pointer is. */
  function dropOf({ active, over, activatorEvent, delta }: DragMoveEvent): TDrop | null {
    if (!over || over.id === active.id) return null;
    const pointer = (activatorEvent as PointerEvent).clientY + delta.y;
    const ratio = (pointer - over.rect.top) / over.rect.height;
    const wanted: TPlace = ratio < EDGE ? 'before' : ratio > 1 - EDGE ? 'after' : 'inside';
    // Where it cannot go inside, it goes next to the row, on the nearer side.
    const order: TPlace[] =
      wanted === 'inside' ? ['inside', ratio < 0.5 ? 'before' : 'after'] : [wanted];
    const id = `${over.id}`;
    const place = order.find((item) => placeBranch(tabs, `${active.id}`, id, item));
    return place ? { id, place } : null;
  }

  function onDragEnd(event: DragEndEvent) {
    const target = dropOf(event);
    setDrop(null);
    setDragged(null);
    if (target) placeTab(`${event.active.id}`, target.id, target.place);
  }

  return (
    <div className="flex min-h-0 flex-col">
      <DndContext
        id="mermaid-page-tree"
        sensors={sensors}
        // The row under the pointer is the one a page lands on, as in a file tree.
        collisionDetection={pointerWithin}
        onDragStart={({ active }) => setDragged(pages.find((tab) => tab.id === active.id) ?? null)}
        onDragMove={(event) => setDrop(dropOf(event))}
        onDragEnd={onDragEnd}
        onDragCancel={() => {
          setDrop(null);
          setDragged(null);
        }}
      >
        <ul role="tree" aria-label={text.label} className="min-h-0 overflow-y-auto p-1">
          {rows.map(({ tab, hasChildren }) => (
            <PageTreeRow
              key={tab.id}
              tab={tab}
              name={nameOf(tab)}
              nameOf={nameOf}
              indent={(levelOf(tab) - base) * 1.25}
              isActive={tab.id === activeId}
              hasChildren={hasChildren}
              isCollapsed={collapsed.includes(tab.id)}
              drop={drop?.id === tab.id ? drop.place : null}
              onToggle={() =>
                setCollapsed((ids) =>
                  ids.includes(tab.id) ? ids.filter((id) => id !== tab.id) : [...ids, tab.id]
                )
              }
              onSelect={() => onSelect(tab.id)}
              onRename={(name) => renameTab(tab.id, name)}
              onAddSub={() => onAddSub(tab.id)}
              onRemove={() => onRemove(tab)}
            />
          ))}
        </ul>
        {/* The menu holding the tree is moved with a transform, which would shift a fixed overlay. */}
        {createPortal(
          <DragOverlay dropAnimation={null} className="z-[60]">
            {dragged && (
              <div className="flex h-8 w-64 cursor-grabbing items-center rounded-md border bg-popover px-3 text-xs font-medium shadow-lg">
                <span className="truncate">{nameOf(dragged)}</span>
              </div>
            )}
          </DragOverlay>,
          document.body
        )}
      </DndContext>
      <div className="flex flex-col gap-1 border-t p-1">
        {footer}
        <p className="px-2 py-1 text-[11px] leading-snug text-muted-foreground">{text.menuHint}</p>
      </div>
    </div>
  );
}
