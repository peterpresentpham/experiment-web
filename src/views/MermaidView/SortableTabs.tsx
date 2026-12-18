'use client';

import {
  closestCenter,
  DndContext,
  DragEndEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { horizontalListSortingStrategy, SortableContext } from '@dnd-kit/sortable';
import { ReactNode } from 'react';

type TProps = {
  label: string;
  /** Ids of the tabs, in order. */
  ids: string[];
  onMove: (id: string, index: number) => void;
  children: ReactNode;
};

const silent = () => undefined;
/** Tabs are moved by keyboard without dragging, so there is nothing to announce. */
const ACCESSIBILITY = {
  announcements: {
    onDragStart: silent,
    onDragOver: silent,
    onDragEnd: silent,
    onDragCancel: silent,
  },
  screenReaderInstructions: { draggable: '' },
};

/** The row of tabs. The others make room while one is dragged, to show where it will land. */
export default function SortableTabs({ label, ids, onMove, children }: TProps) {
  const sensors = useSensors(
    // A press without movement still selects the tab, and two of them rename it.
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    // A finger that moves right away scrolls the row.
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  function onDragEnd({ active, over }: DragEndEvent) {
    if (over && over.id !== active.id) onMove(`${active.id}`, ids.indexOf(`${over.id}`));
  }

  return (
    <DndContext
      // A fixed id: generated ones differ between the server and the browser.
      id="mermaid-tabs"
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={ACCESSIBILITY}
      onDragEnd={onDragEnd}
    >
      <SortableContext items={ids} strategy={horizontalListSortingStrategy}>
        <div role="tablist" aria-label={label} className="flex min-w-0 gap-1 overflow-x-auto">
          {children}
        </div>
      </SortableContext>
    </DndContext>
  );
}
