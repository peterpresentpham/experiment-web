'use client';

import { PointerEvent, RefObject, useRef, useState } from 'react';
import { TView } from 'src/hooks/usePanZoom';
import { dragIntent, TDragIntent, TTarget } from 'src/services/mermaid/drag';
import { TFlowchart } from 'src/types/mermaid.type';
import { draggedAt, targetAt } from './targetAt';
import useDiagramEditing from './useDiagramEditing';

/** Movement that turns a click into a drag. */
const DRAG_THRESHOLD = 6;

type TDrag = {
  line: { x1: number; y1: number; x2: number; y2: number };
  intent: TDragIntent | null;
};

type TPress = {
  x: number;
  y: number;
  view: TView;
  target: TTarget | null;
  dragged: ReturnType<typeof draggedAt>;
  moved: boolean;
};

type TOptions = {
  container: RefObject<HTMLDivElement | null>;
  chart: TFlowchart | null;
  view: TView;
  panTo: (x: number, y: number) => void;
  editing: ReturnType<typeof useDiagramEditing>;
};

/**
 * One pointer gesture on the drawing: dragging a shape or a frame title links or moves it,
 * dragging the background pans, and a press without movement selects.
 */
export default function useDiagramPointer({ container, chart, view, panTo, editing }: TOptions) {
  const press = useRef<TPress | null>(null);
  const [drag, setDrag] = useState<TDrag | null>(null);

  function markDrop(target: TTarget | null) {
    container.current!.querySelectorAll('[data-drop]').forEach((element) => {
      element.removeAttribute('data-drop');
    });
    if (!target || target.type === 'edge') return;
    container
      .current!.querySelector(`[data-${target.type}="${target.id}"]`)
      ?.setAttribute('data-drop', '');
  }

  /** The pointer is captured, so the element under it has to be looked up. */
  function under(event: PointerEvent) {
    const element = document.elementFromPoint(event.clientX, event.clientY);
    const inside = element && container.current!.contains(element);
    return { inside: !!inside, target: inside ? targetAt(element) : null };
  }

  function intentAt(event: PointerEvent, dragged: NonNullable<TPress['dragged']>) {
    const { inside, target } = under(event);
    return { target, intent: inside && chart ? dragIntent(chart, dragged, target) : null };
  }

  function onPointerDown(event: PointerEvent) {
    const element = event.target as Element;
    if (event.button !== 0 || !element.closest('[data-surface]')) return;
    press.current = {
      x: event.clientX,
      y: event.clientY,
      view,
      target: targetAt(element),
      dragged: draggedAt(element),
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    const start = press.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    start.moved = true;
    if (!start.dragged) return panTo(start.view.x + dx, start.view.y + dy);

    const { target, intent } = intentAt(event, start.dragged);
    markDrop(intent && (intent.kind === 'link' || intent.kind === 'move') ? target : null);
    const box = container.current!.getBoundingClientRect();
    setDrag({
      line: {
        x1: start.x - box.x,
        y1: start.y - box.y,
        x2: event.clientX - box.x,
        y2: event.clientY - box.y,
      },
      intent,
    });
  }

  function onPointerUp(event: PointerEvent) {
    const start = press.current;
    cancel();
    if (!start) return;
    const { target, dragged, moved } = start;

    if (moved) {
      if (!dragged) return;
      const { intent } = intentAt(event, dragged);
      if (intent?.kind === 'link') editing.link(dragged.id, intent.to);
      else if (intent?.kind === 'move') editing.move(dragged.id, intent.frame);
      else if (intent?.kind === 'create') editing.create('rect', { from: dragged.id });
      else if (intent?.kind === 'blocked') editing.refuse();
    } else if (editing.connectingFrom && (target?.type === 'node' || target?.type === 'frame')) {
      editing.link(editing.connectingFrom, target.id);
    } else {
      editing.setConnectingFrom(null);
      editing.setSelection(target);
    }
  }

  function cancel() {
    press.current = null;
    setDrag(null);
    markDrop(null);
  }

  return { drag, onPointerDown, onPointerMove, onPointerUp, onPointerCancel: cancel };
}
