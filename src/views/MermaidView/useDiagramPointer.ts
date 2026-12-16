'use client';

import { PointerEvent, RefObject, useRef, useState } from 'react';
import { TView } from 'src/hooks/usePanZoom';
import { dragIntent, TDragIntent, TTarget } from 'src/services/mermaid/drag';
import { TFlowchart } from 'src/types/mermaid.type';
import { manyIntent } from 'src/services/mermaid/flowchart.selection';
import { ancestorsOf } from 'src/services/mermaid/flowchart.frames';
import { groupsOf, isGroup } from 'src/services/mermaid/flowchart.groups';
import { draggedAt, targetAt } from './targetAt';
import { nearestFrame } from './nearestFrame';
import { groupAreaAt } from './groupAreaAt';
import useMarquee from './useMarquee';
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
  /** Ids of the several selected elements, when the press is on one of them. */
  group: string[] | null;
  /** Shift, ⌘ or Ctrl was held: the press adds to the selection. */
  isAdding: boolean;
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
  const marquee = useMarquee(container, editing.selectIds);

  function groupAt(target: TTarget | null) {
    const { selection } = editing;
    if (!chart || selection?.type !== 'many' || !target || target.type === 'edge') return null;
    const chain = [target.id, ...ancestorsOf(chart, target.id)];
    return chain.some((id) => selection.ids.includes(id)) ? selection.ids : null;
  }

  /** Outlines what the drop will act on: the frame taking the shape, or the link's other end. */
  function markDrop(intent: TDragIntent | null) {
    container.current!.querySelectorAll('[data-drop]').forEach((element) => {
      element.removeAttribute('data-drop');
    });
    const id =
      intent?.kind === 'link'
        ? intent.to
        : intent?.kind === 'move'
          ? intent.frame
          : intent?.kind === 'reorder'
            ? intent.sibling
            : intent?.kind === 'join'
              ? intent.group
              : null;
    if (!id) return;
    container
      .current!.querySelectorAll(
        `[data-node="${id}"], [data-frame="${id}"], [data-group-area="${id}"]`
      )
      .forEach((element) => element.setAttribute('data-drop', ''));
  }

  /** The pointer is captured, so the element under it has to be looked up. */
  function under(event: PointerEvent) {
    const element = document.elementFromPoint(event.clientX, event.clientY);
    const inside = element && container.current!.contains(element);
    return { inside: !!inside, target: inside ? targetAt(element) : null };
  }

  /** Whether the pointer is past the middle of a shape, along the line the two shapes lie on. */
  function isAfter(event: PointerEvent, dragged: string, over: string) {
    const rectOf = (id: string) =>
      container.current!.querySelector(`[data-node="${id}"]`)?.getBoundingClientRect();
    const from = rectOf(dragged);
    const to = rectOf(over);
    if (!from || !to) return false;
    const isHorizontal = Math.abs(from.x - to.x) > Math.abs(from.y - to.y);
    return isHorizontal
      ? event.clientX > to.x + to.width / 2
      : event.clientY > to.y + to.height / 2;
  }

  /** A drop just short of a frame goes into it: an empty frame is a small thing to hit. */
  function snapped(event: PointerEvent, start: TPress): TTarget | null {
    if (!chart || start.dragged?.isPort) return null;
    const moving = start.group ?? (start.dragged ? [start.dragged.id] : []);
    // Not back into a frame it is leaving, or it could never be dragged out.
    const skip = moving.flatMap((id) => [id, ...ancestorsOf(chart, id)]);
    const id = nearestFrame(container.current!, event.clientX, event.clientY, skip);
    return id ? { type: 'frame', id, onTitle: false } : null;
  }

  /** Dropping a shape on a group, by its title or anywhere in its area, makes it a member. */
  function joining(id: string, group: string): TDragIntent | null {
    if (!chart || id === group || isGroup(chart, id)) return null;
    const isMember = groupsOf(chart).some((item) => item.id === group && item.members.includes(id));
    return isMember ? null : { kind: 'join', group };
  }

  function intentAt(event: PointerEvent, start: TPress) {
    const { inside, target: found } = under(event);
    // Group areas are drawn, not shapes Mermaid knows, so they are found by position.
    const area =
      inside && !found ? groupAreaAt(container.current!, event.clientX, event.clientY) : null;
    const hit: TTarget | null = found ?? (area ? { type: 'node', id: area } : null);
    const { dragged } = start;
    if (chart && dragged?.type === 'node' && !dragged.isPort && !start.group) {
      if (hit?.type === 'node' && isGroup(chart, hit.id)) return joining(dragged.id, hit.id);
    }
    const target = hit ?? snapped(event, start);
    const id = start.dragged?.id ?? (start.target?.type !== 'edge' ? start.target?.id : undefined);
    if (!inside || !chart || !id) return null;
    const over =
      target?.type === 'node' ? { ...target, after: isAfter(event, id, target.id) } : target;
    if (start.group) return manyIntent(chart, start.group, over);
    return start.dragged && dragIntent(chart, start.dragged, over);
  }

  function onPointerDown(event: PointerEvent) {
    const element = event.target as Element;
    if (event.button !== 0 || !element.closest('[data-surface]')) return;
    const target = targetAt(element);
    const isAdding = event.shiftKey || event.metaKey || event.ctrlKey;
    if (isAdding && !target) marquee.begin(event);
    press.current = {
      x: event.clientX,
      y: event.clientY,
      view,
      target,
      dragged: isAdding ? null : draggedAt(element),
      group: isAdding ? null : groupAt(target),
      moved: false,
      isAdding,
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
    if (marquee.move(event)) return;
    if (!start.dragged && !start.group) return panTo(start.view.x + dx, start.view.y + dy);

    const intent = intentAt(event, start);
    markDrop(intent);
    // Shows every frame as a place to drop into, for as long as the drag lasts.
    if (!start.dragged?.isPort) container.current!.setAttribute('data-dragging', '');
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
    if (start?.moved) marquee.end(event);
    cancel();
    if (!start) return;
    const { target, dragged, group, moved } = start;
    // Keys for the selection are read from the canvas, also after a press on the background.
    if (start.isAdding) container.current!.focus({ preventScroll: true });

    if (moved && group) {
      const intent = intentAt(event, start);
      if (intent?.kind === 'move') editing.moveMany(group, intent.frame);
      else if (intent?.kind === 'reorder') editing.reorderAll(group, intent.sibling, intent.after);
      else if (intent?.kind === 'blocked') editing.refuse();
    } else if (moved) {
      if (!dragged) return;
      const intent = intentAt(event, start);
      if (intent?.kind === 'link') editing.link(dragged.id, intent.to);
      else if (intent?.kind === 'move') editing.move(dragged.id, intent.frame);
      else if (intent?.kind === 'reorder')
        editing.reorder(dragged.id, intent.sibling, intent.after);
      else if (intent?.kind === 'join') editing.join(dragged.id, intent.group);
      else if (intent?.kind === 'create') editing.create('rect', { from: dragged.id });
      else if (intent?.kind === 'blocked') editing.refuse();
    } else if (start.isAdding) {
      if (target && target.type !== 'edge') editing.toggle(target.id);
    } else if (editing.connectingFrom && (target?.type === 'node' || target?.type === 'frame')) {
      editing.link(editing.connectingFrom, target.id);
    } else {
      editing.setConnectingFrom(null);
      editing.setSelection(target);
    }
  }

  function cancel() {
    press.current = null;
    marquee.cancel();
    container.current?.removeAttribute('data-dragging');
    setDrag(null);
    markDrop(null);
  }

  return {
    drag,
    marquee: marquee.box,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel: cancel,
  };
}
