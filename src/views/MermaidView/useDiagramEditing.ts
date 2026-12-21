'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import {
  addNode,
  anchorOf,
  connect,
  insertOnEdge,
  removeElements,
  removeFrame,
} from 'src/services/mermaid/flowchart.edit';
import { reorderNode } from 'src/services/mermaid/flowchart.arrange';
import { addGroup, groupsOf, joinGroup } from 'src/services/mermaid/flowchart.groups';
import { duplicateElement, duplicateElements } from 'src/services/mermaid/flowchart.duplicate';
import {
  moveManyInto,
  removeMany,
  reorderMany,
  rootsOf,
  wrapMany,
} from 'src/services/mermaid/flowchart.selection';
import { addFrame, canConnect, moveInto, parentOf } from 'src/services/mermaid/flowchart.frames';
import { isTransparent, setTransparent } from 'src/services/mermaid/flowchart.style';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import { addComponent, TComponent } from 'src/services/mermaid/shared-nodes';
import { useMermaidStore } from 'src/states/mermaid.state';
import { TFlowchart, TFlowShape } from 'src/types/mermaid.type';

export type TSelection =
  | { type: 'node'; id: string }
  | { type: 'frame'; id: string }
  | { type: 'edge'; index: number }
  /** Several nodes and frames at once. */
  | { type: 'many'; ids: string[] };

/** Selection and the edits made on the drawing. Every edit is written straight into the code. */
export default function useDiagramEditing(chart: TFlowchart | null) {
  const { palette, diagram, panel } = useMessages(mermaidMessages);
  const setCode = useMermaidStore((state) => state.fn.setCode);
  const [selection, setSelection] = useState<TSelection | null>(null);
  /** Source while "link to…" waits for the target to be clicked. */
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const inputRef = useRef<HTMLElement>(null);

  function focusLabel() {
    // The bar appears with this render, so the field exists only afterwards.
    requestAnimationFrame(() => {
      const field = inputRef.current;
      field?.focus();
      if (field instanceof HTMLTextAreaElement) field.select();
      else if (field) window.getSelection()?.selectAllChildren(field);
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

  /** A component of the project, placed and linked as `create` does; selected if already here. */
  function reuse(component: TComponent, { from, frame }: { from?: string; frame?: string } = {}) {
    if (!chart) return;
    const added = addComponent(chart, component, from);
    if (!added.isNew) return setSelection({ type: 'node', id: added.id });
    let next = from ? connect(added.chart, from, added.id) : added.chart;
    if (frame) next = moveInto(next, added.id, frame) ?? next;
    setCode(serializeFlowchart(next));
    setSelection({ type: 'node', id: added.id });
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

  function join(id: string, group: string) {
    const next = chart && joinGroup(chart, group, id, panel.member);
    if (next) setCode(serializeFlowchart(next));
  }

  /** Selects these nodes and frames: none, one, or several. */
  function selectIds(ids: string[]) {
    const roots = chart ? rootsOf(chart, ids) : [];
    if (roots.length > 1) return setSelection({ type: 'many', ids: roots });
    const [id] = roots;
    if (!id) return setSelection(null);
    const isFrame = chart!.subgraphs.some((frame) => frame.id === id);
    setSelection({ type: isFrame ? 'frame' : 'node', id });
  }

  /** Adds a node or a frame to the selection, or takes it out. */
  function toggle(id: string) {
    const ids =
      selection?.type === 'many'
        ? selection.ids
        : selection?.type === 'node' || selection?.type === 'frame'
          ? [selection.id]
          : [];
    selectIds(ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]);
  }

  function moveMany(ids: string[], frame: string | undefined) {
    const next = chart && moveManyInto(chart, ids, frame);
    if (next) setCode(serializeFlowchart(next));
    else refuse();
  }

  function frameMany(ids: string[]) {
    if (!chart) return;
    const wrapped = wrapMany(chart, ids, palette.newFrame);
    if (!wrapped) return refuse();
    setCode(serializeFlowchart(wrapped.chart));
    setSelection({ type: 'frame', id: wrapped.id });
    focusLabel();
  }

  function groupMany(ids: string[]) {
    if (!chart) return;
    const title = diagram.newGroup(groupsOf(chart).length + 1);
    const added = addGroup(chart, ids, title, panel.member);
    if (!added) return refuse();
    select(added.chart, { type: 'node', id: added.id });
  }

  /** Makes all of them transparent, or fills them all again when they already are. */
  function clearMany(ids: string[]) {
    if (!chart) return;
    const clear = !ids.every((id) => isTransparent(chart, id));
    const next = ids.reduce((current, id) => setTransparent(current, id, clear), chart);
    setCode(serializeFlowchart(next));
  }

  function reorderAll(ids: string[], sibling: string, after: boolean) {
    if (chart) setCode(serializeFlowchart(reorderMany(chart, ids, sibling, after)));
  }

  function move(id: string, frame: string | undefined) {
    const next = chart && moveInto(chart, id, frame);
    if (next) setCode(serializeFlowchart(next));
    else refuse();
  }

  function reorder(id: string, sibling: string, after: boolean) {
    if (chart) setCode(serializeFlowchart(reorderNode(chart, id, sibling, after)));
  }

  /** The copy is selected without opening its text, so the shortcut can be repeated. */
  function duplicate() {
    if (!chart || !selection || selection.type === 'edge') return;
    if (selection.type === 'many') {
      const copies = duplicateElements(chart, selection.ids);
      if (!copies) return;
      setCode(serializeFlowchart(copies.chart));
      // The copies are not in `chart` yet, so they cannot go through `selectIds`.
      return setSelection({ type: 'many', ids: copies.ids });
    }
    const copy = duplicateElement(chart, selection.id);
    if (!copy) return;
    setCode(serializeFlowchart(copy.chart));
    setSelection({ type: copy.isFrame ? 'frame' : 'node', id: copy.id });
  }

  function remove() {
    if (!chart || !selection) return;
    if (selection.type === 'many') return commit(removeMany(chart, selection.ids), null);
    if (selection.type === 'frame') return commit(removeFrame(chart, selection.id), null);
    const nodes = selection.type === 'node' ? [selection.id] : [];
    const edges = selection.type === 'edge' ? [selection.index] : [];
    // A reversed link takes the hidden link that held it in place with it.
    const anchor = selection.type === 'edge' ? anchorOf(chart, selection.index) : -1;
    if (anchor >= 0) edges.push(anchor);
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
    reuse,
    createFrame,
    insert,
    link,
    move,
    reorder,
    moveMany,
    reorderAll,
    frameMany,
    join,
    clearMany,
    groupMany,
    toggle,
    selectIds,
    duplicate,
    remove,
  };
}
