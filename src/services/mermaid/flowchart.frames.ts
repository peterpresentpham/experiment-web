import { TFlowchart, TFlowSubgraph } from 'src/types/mermaid.type';

// Frames are Mermaid subgraphs. A frame id and a node id never clash, so most functions take either.

export function findFrame(chart: TFlowchart, id: string) {
  return chart.subgraphs.find((frame) => frame.id == id);
}

/** The frame directly holding a node or a frame. */
export function parentOf(chart: TFlowchart, id: string) {
  const frame = findFrame(chart, id);
  return frame ? frame.parent : chart.nodes.find((node) => node.id == id)?.subgraph;
}

/** Every frame around a node or a frame, the nearest first. */
export function ancestorsOf(chart: TFlowchart, id: string) {
  const ancestors: string[] = [];
  let current = parentOf(chart, id);
  while (current && !ancestors.includes(current)) {
    ancestors.push(current);
    current = parentOf(chart, current);
  }
  return ancestors;
}

/** Mermaid cannot draw a link between a frame and something inside it. */
export function canConnect(chart: TFlowchart, source: string, target: string) {
  if (findFrame(chart, source) && source == target) return false;
  return (
    !ancestorsOf(chart, source).includes(target) && !ancestorsOf(chart, target).includes(source)
  );
}

/** Frames that can take this node or frame, in model order. */
export function framesFor(chart: TFlowchart, id: string) {
  return chart.subgraphs.filter(
    (frame) => frame.id != id && !ancestorsOf(chart, frame.id).includes(id)
  );
}

/**
 * Moves a node or a frame into a frame, or out of all of them. Returns null when that is
 * impossible: a frame into itself, or a move that would leave a link between a frame and its
 * content.
 */
export function moveInto(chart: TFlowchart, id: string, parent: string | undefined) {
  if (parent && !framesFor(chart, id).some((frame) => frame.id == parent)) return null;
  const next: TFlowchart = {
    ...chart,
    nodes: chart.nodes.map((node) => (node.id == id ? { ...node, subgraph: parent } : node)),
    subgraphs: chart.subgraphs.map((frame) => (frame.id == id ? { ...frame, parent } : frame)),
  };
  const drawable = next.edges.every((edge) => canConnect(next, edge.source, edge.target));
  return drawable ? next : null;
}

function nextFrameId(chart: TFlowchart) {
  const used = new Set([...chart.nodes, ...chart.subgraphs].map((item) => item.id));
  let index = 1;
  while (used.has(`g${index}`)) index++;
  return `g${index}`;
}

export function addFrame(chart: TFlowchart, frame: { title: string; parent?: string }) {
  const id = nextFrameId(chart);
  const added: TFlowSubgraph = { id, ...frame };
  return { id, chart: { ...chart, subgraphs: [...chart.subgraphs, added] } };
}

export function updateFrame(
  chart: TFlowchart,
  id: string,
  patch: { title?: string; direction?: string }
): TFlowchart {
  return {
    ...chart,
    subgraphs: chart.subgraphs.map((frame) => (frame.id == id ? { ...frame, ...patch } : frame)),
  };
}
