import { joinGroups } from 'src/services/mermaid/flowchart.groups';
import { nextNodeId } from 'src/services/mermaid/flowchart.edit';
import { addFrame, ancestorsOf, findFrame } from 'src/services/mermaid/flowchart.frames';
import { rootsOf } from 'src/services/mermaid/flowchart.selection';
import { TFlowchart } from 'src/types/mermaid.type';

/** `style` and `class` statements for the copies, so they look like what they were copied from. */
function copiedStyles(directives: string[], copies: Map<string, string>) {
  return directives.flatMap((directive) => {
    const match = /^(style|class)\s+(\S+)(\s.*)$/.exec(directive);
    if (!match) return [];
    const [, keyword, targets, rest] = match;
    return targets.split(',').flatMap((id) => {
      const copy = copies.get(id);
      return copy ? [`${keyword} ${copy}${rest}`] : [];
    });
  });
}

/**
 * Copies nodes, and frames with everything inside them, next to the originals. Links between
 * copied elements are copied too; links to anything else are not.
 */
export function duplicateElements(chart: TFlowchart, ids: string[]) {
  const roots = rootsOf(chart, ids);
  if (roots.length == 0) return null;

  const inside = (other: string) =>
    roots.includes(other) || ancestorsOf(chart, other).some((id) => roots.includes(id));
  const copies = new Map<string, string>();
  let next = chart;

  // All frames first: a frame can come before the one that holds it.
  const frames = chart.subgraphs.filter((frame) => inside(frame.id));
  for (const frame of frames) {
    const added = addFrame(next, { title: frame.title });
    copies.set(frame.id, added.id);
    next = added.chart;
  }
  const copiedParent = (parent?: string) => parent && (copies.get(parent) ?? parent);
  next = {
    ...next,
    subgraphs: next.subgraphs.map((frame) => {
      const original = frames.find((item) => copies.get(item.id) == frame.id);
      if (!original) return frame;
      return { ...original, id: frame.id, parent: copiedParent(original.parent) };
    }),
  };

  for (const node of chart.nodes.filter((item) => inside(item.id))) {
    const copy = nextNodeId(next);
    copies.set(node.id, copy);
    next = {
      ...next,
      nodes: [...next.nodes, { ...node, id: copy, subgraph: copiedParent(node.subgraph) }],
    };
  }

  // Copied links go last, so that `linkStyle` numbers keep pointing at the same links.
  const edges = chart.edges.flatMap((edge) => {
    const source = copies.get(edge.source);
    const target = copies.get(edge.target);
    return source && target ? [{ ...edge, source, target }] : [];
  });

  return {
    ids: roots.map((id) => copies.get(id)!),
    chart: joinGroups(
      {
        ...next,
        edges: [...next.edges, ...edges],
        directives: [...next.directives, ...copiedStyles(chart.directives, copies)],
      },
      copies
    ),
  };
}

export function duplicateElement(chart: TFlowchart, id: string) {
  const copy = duplicateElements(chart, [id]);
  return copy && { id: copy.ids[0], isFrame: !!findFrame(chart, id), chart: copy.chart };
}
