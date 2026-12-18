import { TFlowchart } from 'src/types/mermaid.type';
import { reorderLinkStyle } from './flowchart.arrange';
import { TPoint } from './tidy';

// ELK settles for the first arrangement it finds good, and inside frames it often misses a better
// one. So a drawing with crossings is drawn again with its shapes in other orders, each taken from
// where the shapes linked to them stand. Only the drawing changes, never the code.

export type TDrawing = {
  svg: string;
  /** Groups that could not be drawn as areas in this arrangement. */
  failed: string[];
  /** Links crossing links or running over shapes. */
  count: number;
  /** The centre of each shape by node id. */
  centers: Map<string, TPoint>;
};

/** Drawing larger diagrams again and again would hold up typing. */
const MAX_LINKS = 40;
const ROUNDS = 3;

const isBetter = (a: TDrawing, b: TDrawing) =>
  a.failed.length < b.failed.length || (a.failed.length == b.failed.length && a.count < b.count);

const average = (values: number[]) =>
  values.reduce((total, value) => total + value, 0) / values.length;

/**
 * Shapes that stand next to each other, in blocks: the blocks keep their order, or the opposite
 * one, while the shapes of a block may change places.
 */
export type TRow = string[][];

/** Puts the shapes of a row back in its order, whichever way round is closer. */
function settle(row: TRow, placeOf: Map<string, number>) {
  const place = (id: string) => placeOf.get(id) ?? 0;
  const blocks = row.map((block) => [...block].sort((a, b) => place(a) - place(b)));
  const places = blocks.flat().map(place);
  const centers = row.flatMap((block, index) => block.map(() => index));
  const center = average(centers);
  const slope = places.reduce((total, at, index) => total + (centers[index] - center) * at, 0);
  const ids = (slope < 0 ? blocks.reverse() : blocks).flat();
  places.sort((a, b) => a - b);
  // The fraction keeps shapes at the same place in order.
  ids.forEach((id, index) => placeOf.set(id, places[index] + index * 1e-6));
}

const DRIFT_STEPS = 30;

/**
 * Places for the shapes of a chart whose `rows` stay where they are: every other shape drifts
 * between the shapes it is linked to, however far away the row is.
 */
export function driftAround(chart: TFlowchart, centers: Map<string, TPoint>, rows: TRow[]) {
  const axis = axisOf(chart);
  const places = new Map([...centers].map(([id, center]) => [id, center[axis]]));
  for (const row of rows) settle(row, places);
  const held = new Set(rows.flat(2));
  for (let step = 0; step < DRIFT_STEPS; step++) {
    for (const { id } of chart.nodes) {
      if (held.has(id)) continue;
      const linked = linkedPlaces(chart, id, ['source', 'target'], places);
      if (linked.length) places.set(id, average(linked));
    }
  }
  return new Map([...centers].map(([id, center]) => [id, { ...center, [axis]: places.get(id)! }]));
}

const axisOf = ({ direction }: TFlowchart) =>
  direction == 'LR' || direction == 'RL' ? ('y' as const) : ('x' as const);

type TEnd = 'source' | 'target';

/** Places of the shapes at the `ends` of the links of a shape. */
function linkedPlaces(chart: TFlowchart, id: string, ends: TEnd[], places: Map<string, number>) {
  return chart.edges.flatMap((edge) => {
    if (edge.line == 'invisible') return [];
    return ends.flatMap((end) => {
      const isLinked = edge[end == 'source' ? 'target' : 'source'] == id && edge[end] != id;
      const place = isLinked ? places.get(edge[end]) : undefined;
      return place === undefined ? [] : [place];
    });
  });
}

/**
 * The chart with its shapes and frames in the order of the shapes they are linked to: those before
 * them (`source`) or after them (`target`), or as they stand without a `side`. Shapes without such
 * links keep their own place. `rows` are shapes that have to stay next to each other as listed, or
 * the other way round.
 */
export function orderByLinks(
  chart: TFlowchart,
  centers: Map<string, TPoint>,
  side: TEnd | null,
  rows: TRow[] = []
): TFlowchart {
  const axis = axisOf(chart);
  // The others line up with a row as it should be, not as it was drawn.
  const placed = new Map([...centers].map(([id, center]) => [id, center[axis]]));
  for (const row of rows) settle(row, placed);
  const placeOf = new Map(
    chart.nodes.map(({ id }) => {
      const linked = side ? linkedPlaces(chart, id, [side], placed) : [];
      return [id, linked.length ? average(linked) : (placed.get(id) ?? 0)] as const;
    })
  );
  for (const row of rows) settle(row, placeOf);

  const parentOf = new Map(chart.subgraphs.map((frame) => [frame.id, frame.parent]));
  const inside = new Map<string, number[]>();
  for (const node of chart.nodes) {
    for (let frame = node.subgraph; frame; frame = parentOf.get(frame)) {
      inside.set(frame, [...(inside.get(frame) ?? []), placeOf.get(node.id)!]);
    }
  }
  const placeOfFrame = (id: string) => average(inside.get(id) ?? [0]);
  // Links meeting at a shape arrive in the order they are listed. Links between the same two shapes
  // keep theirs, on which the ids Mermaid gives them depend.
  const place = (id: string) => placeOf.get(id) ?? 0;
  const order = chart.edges
    .map((_, index) => index)
    .sort((a, b) => {
      const [first, second] = [chart.edges[a], chart.edges[b]];
      return (
        place(first.source) - place(second.source) || place(first.target) - place(second.target)
      );
    });
  const position = new Map(order.map((from, to) => [from, to]));
  return {
    ...chart,
    edges: order.map((index) => chart.edges[index]),
    // `linkStyle` counts links, so its numbers follow them.
    directives: chart.directives.map((directive) => reorderLinkStyle(directive, position)),
    nodes: [...chart.nodes].sort((a, b) => placeOf.get(a.id)! - placeOf.get(b.id)!),
    subgraphs: [...chart.subgraphs].sort((a, b) => placeOfFrame(a.id) - placeOfFrame(b.id)),
  };
}

/**
 * The best drawing found. `draw` can be told to keep the order of the chart, which ELK otherwise
 * treats as a hint. The number of tries is fixed, so that the same code always looks the same.
 */
export async function untangle(
  chart: TFlowchart,
  draw: (chart: TFlowchart, keepsOrder: boolean) => Promise<TDrawing>,
  shared?: {
    /** The same chart with the members of groups tied together. */
    held: TFlowchart;
    rows: TRow[];
  }
): Promise<TDrawing> {
  let best = await draw(chart, false);
  let latest = best;
  const isDone = () => best.failed.length == 0 && best.count == 0;
  const tried = new Set<string>();

  async function attempt(candidate: TFlowchart) {
    const key = [
      ...[...candidate.nodes, ...candidate.subgraphs].map(({ id }) => id),
      ...candidate.edges.map(({ source, target }) => `${source} ${target}`),
    ].join('\n');
    if (isDone() || tried.has(key)) return;
    tried.add(key);
    // Lets the page take in typing between two drawings.
    await new Promise((resolve) => setTimeout(resolve));
    latest = await draw(candidate, true);
    if (isBetter(latest, best)) best = latest;
  }

  // Keeping the order can hold a group together that ELK would tear apart.
  if (best.failed.length > 0) await attempt(chart);
  let base = chart;
  if (best.failed.length > 0 && shared) {
    base = shared.held;
    await attempt(base);
  }
  if (shared && !isDone()) {
    const around = driftAround(base, latest.centers, shared.rows);
    await attempt(orderByLinks(base, around, null, shared.rows));
  }
  // With a group still torn apart, the caller lays out another chart: this one is not shown.
  if ((best.failed.length > 0 && !shared) || chart.edges.length > MAX_LINKS) return best;
  for (let round = 0; round < ROUNDS && !isDone(); round++) {
    // Each side in turn, from where the last try put the other one.
    await attempt(orderByLinks(base, latest.centers, 'source', shared?.rows));
    await attempt(orderByLinks(base, latest.centers, 'target', shared?.rows));
  }
  return best;
}
