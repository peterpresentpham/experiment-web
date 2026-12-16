'use client';

import { RefObject } from 'react';
import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { manyIntent } from 'src/services/mermaid/flowchart.selection';
import { enclosing, neighborOf, TBox, TNudge } from 'src/services/mermaid/neighbor';
import { TFlowchart } from 'src/types/mermaid.type';
import useDiagramEditing from './useDiagramEditing';

type TOptions = {
  container: RefObject<HTMLElement | null>;
  chart: TFlowchart | null;
  /** Positions are read off the drawing, so it has to be the drawing of this chart. */
  isCurrent: boolean;
  editing: ReturnType<typeof useDiagramEditing>;
};

/** Moves the selected shape past its neighbour on one side. */
export default function useNudge({ container, chart, isCurrent, editing }: TOptions) {
  const { diagram } = useMessages(mermaidMessages);

  return function nudge(direction: TNudge) {
    const { selection } = editing;
    if (!chart || !isCurrent) return;
    if (selection?.type !== 'node' && selection?.type !== 'many') return;
    const ids = selection.type === 'node' ? [selection.id] : selection.ids;
    const selected = chart.nodes.filter((node) => ids.includes(node.id));
    const parent = selected[0]?.subgraph;
    if (selected.length !== ids.length || selected.some((node) => node.subgraph !== parent)) {
      return void toast.info(diagram.nudge.mixed);
    }
    const boxes: TBox[] = [];
    for (const node of chart.nodes) {
      if (node.subgraph !== parent) continue;
      const rect = container.current?.querySelector(`[data-node="${node.id}"]`);
      if (!rect) continue;
      const { x, y, width, height } = rect.getBoundingClientRect();
      boxes.push({ id: node.id, x, y, width, height });
    }
    const block = enclosing(boxes.filter((item) => ids.includes(item.id)));
    const others = boxes.filter((item) => !ids.includes(item.id));
    const sibling = block && neighborOf(block, others, direction);
    if (!sibling) return void toast.info(diagram.nudge.none);

    const after = direction === 'right' || direction === 'down';
    const intent = manyIntent(chart, ids, { type: 'node', id: sibling, after });
    if (intent?.kind === 'reorder') editing.reorderAll(ids, sibling, after);
    else toast.info(diagram.drag.linked);
  };
}
