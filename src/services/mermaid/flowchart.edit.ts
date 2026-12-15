import { TFlowchart, TFlowEdge, TFlowShape } from 'src/types/mermaid.type';

export function nextNodeId(chart: TFlowchart) {
  const used = new Set([...chart.nodes, ...chart.subgraphs].map((item) => item.id));
  let index = 1;
  while (used.has(`n${index}`)) index++;
  return `n${index}`;
}

/** A node added next to `near` joins the same subgraph. */
export function addNode(
  chart: TFlowchart,
  node: { shape: TFlowShape; label: string; near?: string }
) {
  const id = nextNodeId(chart);
  const { shape, label, near } = node;
  const subgraph =
    chart.nodes.find((item) => item.id == near)?.subgraph ??
    chart.subgraphs.find((item) => item.id == near)?.parent;
  return {
    id,
    chart: { ...chart, nodes: [...chart.nodes, { id, shape, label, subgraph }] },
  };
}

/** Puts a node in the middle of a link. The label stays on the first half. */
export function insertOnEdge(
  chart: TFlowchart,
  index: number,
  node: { shape: TFlowShape; label: string }
) {
  const edge = chart.edges[index];
  const added = addNode(chart, { ...node, near: edge.source });
  const edges = chart.edges.map((item, position) =>
    position == index ? { ...item, target: added.id } : item
  );
  // The second half goes last, so that `linkStyle` numbers keep pointing at the same links.
  edges.push({ ...edge, source: added.id, label: '' });
  return { id: added.id, chart: { ...added.chart, edges } };
}

export function reverseEdge(chart: TFlowchart, index: number) {
  const { source, target } = chart.edges[index];
  return updateEdge(chart, index, { source: target, target: source });
}

export function updateNode(
  chart: TFlowchart,
  id: string,
  patch: { label?: string; shape?: TFlowShape }
): TFlowchart {
  return {
    ...chart,
    nodes: chart.nodes.map((node) => (node.id == id ? { ...node, ...patch } : node)),
  };
}

export function connect(chart: TFlowchart, source: string, target: string): TFlowchart {
  const edge: TFlowEdge = {
    source,
    target,
    line: 'solid',
    head: 'arrow',
    tail: 'none',
    label: '',
    length: 1,
  };
  return { ...chart, edges: [...chart.edges, edge] };
}

export function updateEdge(chart: TFlowchart, index: number, patch: Partial<TFlowEdge>) {
  return {
    ...chart,
    edges: chart.edges.map((edge, position) => (position == index ? { ...edge, ...patch } : edge)),
  };
}

/** `linkStyle` addresses links by their order, so removing links has to renumber it. */
function renumberLinkStyle(directive: string, removed: Set<number>) {
  const match = /^linkStyle\s+([\d,\s]+?)\s+(\S.*)$/.exec(directive);
  if (!match) return directive;
  const indexes = match[1]
    .split(',')
    .map(Number)
    .filter((index) => !removed.has(index))
    .map((index) => index - [...removed].filter((other) => other < index).length);
  return indexes.length > 0 ? `linkStyle ${indexes.join(',')} ${match[2]}` : null;
}

/** Drops the removed ids from statements that name nodes, which would otherwise recreate them. */
function forgetNodes(directive: string, removed: Set<string>) {
  const match = /^(style|class|click)\s+(\S+)(\s.*)?$/.exec(directive);
  if (!match) return directive;
  const [, keyword, targets, rest = ''] = match;
  const kept = targets.split(',').filter((id) => !removed.has(id));
  return kept.length > 0 ? `${keyword} ${kept.join(',')}${rest}` : null;
}

export function removeElements(
  chart: TFlowchart,
  nodeIds: string[],
  edgeIndexes: number[]
): TFlowchart {
  const nodes = new Set(nodeIds);
  const edges = new Set(edgeIndexes);
  chart.edges.forEach((edge, index) => {
    if (nodes.has(edge.source) || nodes.has(edge.target)) edges.add(index);
  });
  return {
    ...chart,
    nodes: chart.nodes.filter((node) => !nodes.has(node.id)),
    edges: chart.edges.filter((_, index) => !edges.has(index)),
    directives: chart.directives
      .map((directive) => renumberLinkStyle(directive, edges))
      .map((directive) => directive && forgetNodes(directive, nodes))
      .filter((directive) => directive !== null),
  };
}

/** Removes a frame and the links to it. What it held moves up to the frame around it. */
export function removeFrame(chart: TFlowchart, id: string): TFlowchart {
  const parent = chart.subgraphs.find((frame) => frame.id == id)?.parent;
  // Removing it like a node takes care of its links and of the statements that name it.
  const next = removeElements(chart, [id], []);
  return {
    ...next,
    nodes: next.nodes.map((node) => (node.subgraph == id ? { ...node, subgraph: parent } : node)),
    subgraphs: next.subgraphs
      .filter((frame) => frame.id != id)
      .map((frame) => (frame.parent == id ? { ...frame, parent } : frame)),
  };
}
