'use client';

import { RefObject, useState } from 'react';
import { TTarget } from 'src/services/mermaid/drag';
import { updateEdge, updateNode } from 'src/services/mermaid/flowchart.edit';
import { updateFrame } from 'src/services/mermaid/flowchart.frames';
import { TFlowchart } from 'src/types/mermaid.type';
import useDiagramEditing from './useDiagramEditing';

export type TInlineEdit = {
  target: TTarget;
  text: string;
  /** Where the field goes, in pixels of the canvas. */
  box: { x: number; y: number; width: number };
};

const MIN_WIDTH = 160;

function textOf(chart: TFlowchart, target: TTarget) {
  if (target.type == 'edge') {
    const edge = chart.edges[target.index];
    return edge && edge.line != 'invisible' ? edge.label : null;
  }
  if (target.type == 'node') return chart.nodes.find((node) => node.id == target.id)?.label ?? null;
  return chart.subgraphs.find((frame) => frame.id == target.id)?.title ?? null;
}

function withText(chart: TFlowchart, target: TTarget, text: string) {
  if (target.type == 'edge') return updateEdge(chart, target.index, { label: text });
  if (target.type == 'node') return updateNode(chart, target.id, { label: text });
  return updateFrame(chart, target.id, { title: text });
}

function elementOf(container: Element, target: TTarget) {
  if (target.type == 'edge') return container.querySelector(`path[data-link="${target.index}"]`);
  if (target.type == 'node') {
    // A group drawn as an area is edited at its title.
    return (
      container.querySelector(`[data-group="${target.id}"]`) ??
      container.querySelector(`[data-node="${target.id}"]`)
    );
  }
  const frame = container.querySelector(`[data-frame="${target.id}"]`);
  return frame?.querySelector('[data-frame-title]') ?? frame ?? null;
}

/** Editing the text of a shape, a frame or a link in place, on the drawing. */
export default function useInlineEdit(
  container: RefObject<HTMLElement | null>,
  chart: TFlowchart | null,
  editing: ReturnType<typeof useDiagramEditing>
) {
  const [edit, setEdit] = useState<TInlineEdit | null>(null);

  function open(target: TTarget) {
    const text = chart && textOf(chart, target);
    const element = container.current && elementOf(container.current, target);
    if (text == null || !element) return;
    const origin = container.current!.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, MIN_WIDTH), origin.width - 16);
    const x = rect.x - origin.x + (rect.width - width) / 2;
    setEdit({
      target,
      text: text.trim(),
      box: {
        x: Math.min(Math.max(x, 8), origin.width - width - 8),
        y: rect.y - origin.y + rect.height / 2,
        width,
      },
    });
    editing.setSelection(null);
  }

  /** `null` leaves the text as it was. */
  function close(text: string | null) {
    if (chart && edit && text !== null && text.trim() !== edit.text) {
      const selected =
        edit.target.type == 'frame' ? { type: 'frame' as const, id: edit.target.id } : edit.target;
      editing.commit(withText(chart, edit.target, text.trim()), selected);
    }
    setEdit(null);
    // Back to the canvas, so that its shortcuts work right away.
    container.current?.focus({ preventScroll: true });
  }

  return { edit, open, close };
}
