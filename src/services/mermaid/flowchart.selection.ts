import { TFlowchart } from 'src/types/mermaid.type';
import { reorderNode } from './flowchart.arrange';
import { removeElements } from './flowchart.edit';
import { addFrame, ancestorsOf, canConnect, findFrame, parentOf } from './flowchart.frames';
import { TDragIntent, TTarget } from './drag';

/** The selected nodes and frames that exist and are not already inside a selected frame. */
export function rootsOf(chart: TFlowchart, ids: string[]) {
  const known = new Set([...chart.nodes, ...chart.subgraphs].map((item) => item.id));
  return ids.filter(
    (id) => known.has(id) && !ancestorsOf(chart, id).some((frame) => ids.includes(frame))
  );
}

/** Removes the selected elements, frames with everything inside them. */
export function removeMany(chart: TFlowchart, ids: string[]) {
  const roots = rootsOf(chart, ids);
  const gone = [...chart.nodes, ...chart.subgraphs]
    .map((item) => item.id)
    .filter((id) => roots.some((root) => root == id || ancestorsOf(chart, id).includes(root)));
  // Frame ids go through the same path as nodes, which drops their links and styles.
  const next = removeElements(chart, gone, []);
  return { ...next, subgraphs: next.subgraphs.filter((frame) => !gone.includes(frame.id)) };
}

/** Moves the selected elements into a frame, or out of all frames, in one step. */
export function moveManyInto(chart: TFlowchart, ids: string[], parent: string | undefined) {
  const roots = rootsOf(chart, ids);
  if (parent && roots.some((id) => id == parent || ancestorsOf(chart, parent).includes(id))) {
    return null;
  }
  const next: TFlowchart = {
    ...chart,
    nodes: chart.nodes.map((node) =>
      roots.includes(node.id) ? { ...node, subgraph: parent } : node
    ),
    subgraphs: chart.subgraphs.map((frame) =>
      roots.includes(frame.id) ? { ...frame, parent } : frame
    ),
  };
  return next.edges.every((edge) => canConnect(next, edge.source, edge.target)) ? next : null;
}

/** Puts a new frame around the selected elements, inside the frame they share if there is one. */
export function wrapMany(chart: TFlowchart, ids: string[], title: string) {
  const parents = new Set(rootsOf(chart, ids).map((id) => parentOf(chart, id)));
  const added = addFrame(chart, { title, parent: parents.size == 1 ? [...parents][0] : undefined });
  const next = moveManyInto(added.chart, ids, added.id);
  return next && { id: added.id, chart: next };
}

/** Puts the selected nodes before or after a sibling, keeping their order among themselves. */
export function reorderMany(chart: TFlowchart, ids: string[], sibling: string, after: boolean) {
  const nodes = chart.nodes.map((node) => node.id).filter((id) => ids.includes(id));
  // Each one lands directly next to the sibling, so those after it are placed last to first.
  if (after) nodes.reverse();
  return nodes.reduce((current, id) => reorderNode(current, id, sibling, after), chart);
}

/** Meaning of dropping a selection of several elements somewhere. */
export function manyIntent(
  chart: TFlowchart,
  ids: string[],
  over: TTarget | null
): TDragIntent | null {
  if (over?.type == 'edge') return null;
  const roots = rootsOf(chart, ids);
  const isOwn = (id: string) =>
    roots.includes(id) || ancestorsOf(chart, id).some((frame) => roots.includes(frame));
  if (over && isOwn(over.id)) return null;

  const destination = over?.type == 'node' ? parentOf(chart, over.id) : over?.id;
  if (roots.every((id) => parentOf(chart, id) == destination)) {
    if (over?.type != 'node' || roots.some((id) => findFrame(chart, id))) return null;
    const isLinked = chart.edges.some(
      ({ source, target }) =>
        (source == over.id && roots.includes(target)) ||
        (target == over.id && roots.includes(source))
    );
    return isLinked
      ? { kind: 'linked' }
      : { kind: 'reorder', sibling: over.id, after: !!over.after };
  }
  return moveManyInto(chart, roots, destination)
    ? { kind: 'move', frame: destination }
    : { kind: 'blocked' };
}
