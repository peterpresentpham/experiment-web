'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import {
  addNode,
  connect,
  insertOnEdge,
  removeElements,
  removeFrame,
} from 'src/services/mermaid/flowchart.edit';
import { addFrame, canConnect, moveInto, parentOf } from 'src/services/mermaid/flowchart.frames';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import { useMermaidStore } from 'src/states/mermaid.state';
import { TFlowchart, TFlowShape } from 'src/types/mermaid.type';

export type TSelection =
  { type: 'node'; id: string } | { type: 'frame'; id: string } | { type: 'edge'; index: number };

/** Selection and the edits made on the drawing. Every edit is written straight into the code. */
export default function useDiagramEditing(chart: TFlowchart | null) {
  const { palette, diagram } = useMessages(mermaidMessages);
  const setCode = useMermaidStore((state) => state.fn.setCode);
  const [selection, setSelection] = useState<TSelection | null>(null);
  /** Source while "link to…" waits for the target to be clicked. */
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  function focusLabel() {
    // The bar appears with this render, so the field exists only afterwards.
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }

  const refuse = () => void toast.error(diagram.drag.blocked);

  function commit(next: TFlowchart, selected: TSelection | null) {
    setCode(serializeFlowchart(next), 'typing');
    setSelection(selected);
  }

  /** A new element is selected with its text ready to be typed over. */
  function select(next: TFlowchart, selected: TSelection) {
    setCode(serializeFlowchart(next));
    setSelection(selected);
    focusLabel();
  }

  /** `from` links the new node to an existing one; `frame` puts it inside a frame. */
  function create(shape: TFlowShape, { from, frame }: { from?: string; frame?: string } = {}) {
    if (!chart) return;
    const added = addNode(chart, { shape, label: palette.newNode, near: from });
    let next = from ? connect(added.chart, from, added.id) : added.chart;
    if (frame) next = moveInto(next, added.id, frame) ?? next;
    select(next, { type: 'node', id: added.id });
  }

  /**
   * A frame around `wrap`, or else a frame inside `parent` holding one new node: Mermaid draws an
   * empty frame as an ordinary box.
   */
  function createFrame({ wrap, parent }: { wrap?: string; parent?: string } = {}) {
    if (!chart) return;
    const added = addFrame(chart, {
      title: palette.newFrame,
      parent: wrap ? parentOf(chart, wrap) : parent,
    });
    let next = added.chart;
    if (wrap) next = moveInto(next, wrap, added.id) ?? next;
    else {
      const node = addNode(next, { shape: 'rect', label: palette.newNode });
      next = moveInto(node.chart, node.id, added.id) ?? node.chart;
    }
    select(next, { type: 'frame', id: added.id });
  }

  function insert(shape: TFlowShape, edgeIndex: number) {
    if (!chart) return;
    const added = insertOnEdge(chart, edgeIndex, { shape, label: palette.newNode });
    select(added.chart, { type: 'node', id: added.id });
  }

  function link(source: string, target: string) {
    setConnectingFrom(null);
    if (!chart) return;
    if (!canConnect(chart, source, target)) return refuse();
    setCode(serializeFlowchart(connect(chart, source, target)));
    setSelection({ type: 'edge', index: chart.edges.length });
  }

  function move(id: string, frame: string | undefined) {
    const next = chart && moveInto(chart, id, frame);
    if (next) setCode(serializeFlowchart(next));
    else refuse();
  }

  function remove() {
    if (!chart || !selection) return;
    if (selection.type === 'frame') return commit(removeFrame(chart, selection.id), null);
    const nodes = selection.type === 'node' ? [selection.id] : [];
    const edges = selection.type === 'edge' ? [selection.index] : [];
    commit(removeElements(chart, nodes, edges), null);
  }

  return {
    selection,
    setSelection,
    connectingFrom,
    setConnectingFrom,
    inputRef,
    focusLabel,
    refuse,
    commit,
    create,
    createFrame,
    insert,
    link,
    move,
    remove,
  };
}
