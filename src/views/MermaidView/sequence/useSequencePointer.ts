'use client';

import { PointerEvent, RefObject, useRef, useState } from 'react';
import { TView } from 'src/hooks/usePanZoom';
import { addMessage, moveParticipant, moveStatementTo } from 'src/services/mermaid/sequence.edit';
import { anchorAt, columnAt, columnSlotAt, TSeqLayout } from 'src/services/mermaid/sequence-dom';
import { TSequence } from 'src/types/mermaid.type';
import type { TSequenceEditing } from './useSequenceEditing';

/** Movement that turns a click into a drag. */
const DRAG_THRESHOLD = 6;

/** What a press landed on. */
export type TSeqTarget =
  { type: 'col'; id: string } | { type: 'life'; id: string } | { type: 'step'; index: number };

/** What a drag shows while it goes on, in the canvas' own pixels. */
export type TSeqDrag =
  | {
      kind: 'step';
      from: string;
      to: string | null;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      y: number;
    }
  | { kind: 'column'; x: number; top: number; bottom: number }
  | { kind: 'move'; y: number; left: number; right: number };

type TPress = {
  x: number;
  y: number;
  view: TView;
  target: TSeqTarget | null;
  moved: boolean;
};

export function targetOf(element: Element | null): TSeqTarget | null {
  const hit = element?.closest('[data-seq-col], [data-seq-life], [data-seq-step]');
  if (!(hit instanceof Element)) return null;
  const col = hit.getAttribute('data-seq-col');
  if (col !== null) return { type: 'col', id: col };
  const life = hit.getAttribute('data-seq-life');
  if (life !== null) return { type: 'life', id: life };
  return { type: 'step', index: Number(hit.getAttribute('data-seq-step')) };
}

type TOptions = {
  container: RefObject<HTMLDivElement | null>;
  sequence: TSequence | null;
  layout: RefObject<TSeqLayout | null>;
  view: TView;
  panTo: (x: number, y: number) => void;
  editing: TSequenceEditing;
  newStepText: string;
};

/**
 * One pointer gesture on a sequence diagram. Dragging from a column's line to another column adds
 * a step at that height, dragging a column's head moves the column, dragging a step or a note
 * moves it up or down, and dragging the background pans. A press without movement selects.
 */
export default function useSequencePointer(options: TOptions) {
  const { container, sequence, layout, view, panTo, editing, newStepText } = options;
  const press = useRef<TPress | null>(null);
  const [drag, setDrag] = useState<TSeqDrag | null>(null);

  const svgOf = () => container.current?.querySelector('svg') ?? null;

  /** Client pixels to drawing coordinates. */
  function toDrawing(x: number, y: number) {
    const matrix = svgOf()?.getScreenCTM()?.inverse();
    return matrix ? new DOMPoint(x, y).matrixTransform(matrix) : null;
  }

  /** Drawing coordinates to the canvas' own pixels. */
  function toCanvas(x: number, y: number) {
    const matrix = svgOf()?.getScreenCTM();
    const origin = container.current!.getBoundingClientRect();
    const point = new DOMPoint(x, y).matrixTransform(matrix ?? undefined);
    return { x: point.x - origin.x, y: point.y - origin.y };
  }

  function markDrop(selector: string | null) {
    container.current!.querySelectorAll('[data-drop]').forEach((element) => {
      element.removeAttribute('data-drop');
    });
    if (selector) {
      container.current!.querySelectorAll(selector).forEach((element) => {
        element.setAttribute('data-drop', '');
      });
    }
  }

  /** What the drag would do if it ended at the client point. */
  function intentAt(clientX: number, clientY: number): TSeqDrag | null {
    const start = press.current;
    const map = layout.current;
    const point = toDrawing(clientX, clientY);
    if (!start?.target || !map || !point || !sequence) return null;
    const { target } = start;
    const startPoint = toDrawing(start.x, start.y)!;
    if (target.type == 'life') {
      const to = columnAt(map, point.x);
      const fromX = map.columns.find((column) => column.id == target.id)?.x ?? startPoint.x;
      const a = toCanvas(fromX, startPoint.y);
      const b = toCanvas(point.x, startPoint.y);
      return {
        kind: 'step',
        from: target.id,
        to,
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        y: startPoint.y,
      };
    }
    if (target.type == 'col') {
      const slot = columnSlotAt(map, point.x, target.id);
      const others = map.columns.filter((column) => column.id != target.id);
      const left = others[slot - 1]?.x;
      const right = others[slot]?.x;
      const x =
        left !== undefined && right !== undefined
          ? (left + right) / 2
          : left !== undefined
            ? left + 75
            : (right ?? point.x) - 75;
      const top = toCanvas(x, 0);
      const bottom = toCanvas(x, map.bottom);
      return { kind: 'column', x: top.x, top: top.y, bottom: bottom.y };
    }
    const statement = sequence.statements[target.index];
    if (statement?.type != 'message' && statement?.type != 'note') return null;
    const before = anchorAt(map, point.y, sequence.statements.length);
    const anchor = map.anchors.find((item) => item.index == before);
    const y = anchor?.y ?? map.bottom;
    const xs = map.columns.map((column) => column.x);
    const a = toCanvas(Math.min(...xs) - 40, y - 4);
    const b = toCanvas(Math.max(...xs) + 40, y - 4);
    return { kind: 'move', y: a.y, left: a.x, right: b.x };
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return;
    // Bars and fields over the drawing handle their own presses.
    if (!(event.target as Element).closest('[data-surface]')) return;
    const element = document.elementFromPoint(event.clientX, event.clientY);
    let target = sequence ? targetOf(element) : null;
    // A block or branch title cannot be dragged: a press on a column line under it draws a step,
    // so that a step can be added to an empty branch.
    const type = target?.type == 'step' ? sequence?.statements[target.index]?.type : null;
    if (type == 'block' || type == 'section') {
      const life = document
        .elementsFromPoint(event.clientX, event.clientY)
        .find((item) => item.hasAttribute('data-seq-life'));
      if (life) target = targetOf(life);
    }
    press.current = { x: event.clientX, y: event.clientY, view, target, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent) {
    const start = press.current;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    start.moved = true;
    if (!start.target) return panTo(start.view.x + dx, start.view.y + dy);
    const intent = intentAt(event.clientX, event.clientY);
    setDrag(intent);
    markDrop(
      intent?.kind == 'step' && intent.to ? `[data-seq-life="${CSS.escape(intent.to)}"]` : null
    );
  }

  function finish(event: PointerEvent) {
    const start = press.current;
    press.current = null;
    setDrag(null);
    markDrop(null);
    if (!start || !sequence) return;
    const map = layout.current;
    const { target } = start;

    if (!start.moved) {
      const { connectingFrom } = editing;
      if (connectingFrom && target && target.type != 'step') {
        const added = addMessage(sequence, connectingFrom, target.id, newStepText);
        editing.setConnectingFrom(null);
        return editing.commit(
          added.sequence,
          { type: 'step', index: added.index },
          { focus: true }
        );
      }
      editing.setConnectingFrom(null);
      if (!target) return editing.setSelection(null);
      return editing.setSelection(target.type == 'life' ? { type: 'col', id: target.id } : target);
    }

    const point = toDrawing(event.clientX, event.clientY);
    if (!target || !map || !point) return;
    if (target.type == 'life') {
      const to = columnAt(map, point.x);
      const startPoint = toDrawing(start.x, start.y)!;
      if (!to) return;
      // Dropping on the same column draws a step to itself, as long as the pointer moved down.
      if (
        to == target.id &&
        Math.abs(point.y - startPoint.y) < 20 &&
        Math.abs(point.x - startPoint.x) < 20
      )
        return;
      const at = anchorAt(map, startPoint.y, sequence.statements.length);
      const added = addMessage(sequence, target.id, to, newStepText, at);
      return editing.commit(added.sequence, { type: 'step', index: added.index }, { focus: true });
    }
    if (target.type == 'col') {
      const slot = columnSlotAt(map, point.x, target.id);
      return editing.commit(moveParticipant(sequence, target.id, slot), target);
    }
    const statement = sequence.statements[target.index];
    if (statement?.type != 'message' && statement?.type != 'note') return;
    const before = anchorAt(map, point.y, sequence.statements.length);
    if (before == target.index || before == target.index + 1) return;
    const moved = moveStatementTo(sequence, target.index, before);
    editing.commit(moved.sequence, { type: 'step', index: moved.index });
  }

  return {
    drag,
    onPointerDown,
    onPointerMove,
    onPointerUp: finish,
    onPointerCancel: () => {
      press.current = null;
      setDrag(null);
      markDrop(null);
    },
  };
}
