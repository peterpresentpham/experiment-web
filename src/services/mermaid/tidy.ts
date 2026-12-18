import { TFlowchart } from 'src/types/mermaid.type';
import { reorderLinkStyle } from './flowchart.arrange';

// Other places draw the same code with their own layout, which follows the order of the
// statements. Reordering the links changes nothing in the diagram but can untangle it there.

export type TPoint = { x: number; y: number };
export type TBox = { left: number; top: number; right: number; bottom: number };
/** How hard a drawing is to follow: links crossing links or running over shapes, then length. */
export type TTangle = { count: number; length: number };
/** A drawing measured: its tangle, and the centre of each shape by node id. */
export type TMeasured = TTangle & { centers?: Map<string, TPoint> };

/** Margin by which a link has to enter a shape to count as running over it. */
const INSET = 3;

const side = (p: TPoint, q: TPoint, r: TPoint) =>
  (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

// A point right on the other line counts to one side. Lines at right angles are measured at whole
// steps, so this is common, and the crossing would belong to neither of the segments that meet there.
const segmentsCross = (a: TPoint, b: TPoint, c: TPoint, d: TPoint) =>
  side(a, b, c) > 0 != side(a, b, d) > 0 && side(c, d, a) > 0 != side(c, d, b) > 0;

function boundsOf(line: TPoint[]): TBox {
  const xs = line.map(({ x }) => x);
  const ys = line.map(({ y }) => y);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
}

const overlap = (a: TBox, b: TBox) =>
  a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;

function linesCross(a: TPoint[], b: TPoint[]) {
  for (let i = 1; i < a.length; i++) {
    for (let j = 1; j < b.length; j++) {
      if (segmentsCross(a[i - 1], a[i], b[j - 1], b[j])) return true;
    }
  }
  return false;
}

/** `lines` are the links without their ends, which meet at shapes without being a crossing. */
export function tangleOf(lines: TPoint[][], shapes: TBox[]): TTangle {
  const drawn = lines.filter((line) => line.length > 1);
  const bounds = drawn.map(boundsOf);
  let count = 0;
  let length = 0;
  drawn.forEach((line, i) => {
    for (let k = 1; k < line.length; k++) {
      length += Math.hypot(line[k].x - line[k - 1].x, line[k].y - line[k - 1].y);
    }
    for (let j = i + 1; j < drawn.length; j++) {
      if (overlap(bounds[i], bounds[j]) && linesCross(line, drawn[j])) count++;
    }
    for (const shape of shapes) {
      const isOver = line.some(
        ({ x, y }) =>
          x > shape.left + INSET &&
          x < shape.right - INSET &&
          y > shape.top + INSET &&
          y < shape.bottom - INSET
      );
      // Worse than a crossing: it reads as a link to that shape.
      if (isOver) count += 2;
    }
  });
  return { count, length };
}

const isBetter = (a: TTangle, b: TTangle) =>
  a.count < b.count || (a.count == b.count && a.length < b.length - 1);

/** Links that may change places. A hidden link and the link it belongs to keep theirs. */
function movableLinks({ edges }: TFlowchart) {
  const pair = (a: string, b: string) => [a, b].sort().join('\n');
  const held = new Set(
    edges.filter((edge) => edge.line == 'invisible').map((edge) => pair(edge.source, edge.target))
  );
  return edges.flatMap((edge, index) => (held.has(pair(edge.source, edge.target)) ? [] : [index]));
}

function withOrder(chart: TFlowchart, order: number[]): TFlowchart {
  // `linkStyle` counts links, so its numbers follow them.
  const position = new Map(order.map((from, to) => [from, to]));
  return {
    ...chart,
    edges: order.map((index) => chart.edges[index]),
    directives: chart.directives.map((directive) => reorderLinkStyle(directive, position)),
  };
}

/**
 * The chart written in the order its shapes stand in a drawing, from one side to the other. A
 * layout that reads statements in order then starts from that arrangement.
 */
function inDrawnOrder(chart: TFlowchart, movable: number[], centers: Map<string, TPoint>) {
  const axis = chart.direction == 'LR' || chart.direction == 'RL' ? 'y' : 'x';
  const at = (id: string) => centers.get(id)?.[axis] ?? 0;
  const sorted = [...movable].sort((a, b) => {
    const [first, second] = [chart.edges[a], chart.edges[b]];
    return at(first.source) - at(second.source) || at(first.target) - at(second.target);
  });
  const order = chart.edges.map((_, index) => index);
  movable.forEach((slot, index) => (order[slot] = sorted[index]));
  return { order, nodes: [...chart.nodes].sort((a, b) => at(a.id) - at(b.id)) };
}

type TOptions = {
  /**
   * Measures the chart as drawn by the layout of older Mermaid versions, or by ELK. The chart
   * given to `tidyChart` itself stands for the author's code, which may be written differently.
   */
  measure: (chart: TFlowchart, layout: 'dagre' | 'elk') => Promise<TMeasured>;
  tries?: number;
  /** Whether time is up. */
  isOver?: () => boolean;
};

/**
 * Looks for an order of the statements that draws with fewer crossings: first the one ELK arrives
 * at, then small changes to the better start. Returns the chart itself when nothing helps. Newer Mermaid draws with ELK, older with dagre, and the reader's version is
 * unknown: an order has to be better with dagre and no worse with ELK.
 */
export async function tidyChart(chart: TFlowchart, options: TOptions): Promise<TFlowchart> {
  const { measure, tries = 150, isOver = () => false } = options;
  const movable = movableLinks(chart);
  if (movable.length < 2) return chart;

  const original = await measure(chart, 'dagre');
  if (original.count == 0) return chart;
  const elk = await measure(chart, 'elk');
  let best = chart;
  let bestCount = original.count;
  let current: { order: number[]; nodes: TFlowchart['nodes']; tangle: TTangle } | null = null;

  async function attempt(order: number[], nodes: TFlowchart['nodes']) {
    const candidate = withOrder({ ...chart, nodes }, order);
    const tangle = await measure(candidate, 'dagre');
    if (current && !isBetter(tangle, current.tangle)) return;
    current = { order, nodes, tangle };
    if (tangle.count >= bestCount) return;
    if ((await measure(candidate, 'elk')).count > elk.count) return;
    best = candidate;
    bestCount = tangle.count;
  }

  if (elk.centers) {
    const drawn = inDrawnOrder(chart, movable, elk.centers);
    await attempt(drawn.order, drawn.nodes);
  }
  // Writing the code anew can already change the drawing.
  const asWritten = chart.edges.map((_, index) => index);
  if (bestCount > 0) await attempt(asWritten, chart.nodes);

  // A fixed seed: the same diagram gives the same code each time it is copied.
  let seed = 7;
  const pick = () => {
    seed = (seed * 16807) % 2147483647;
    return movable[seed % movable.length];
  };
  for (let i = 0; i < tries && bestCount > 0 && !isOver(); i++) {
    const start: { order: number[]; nodes: TFlowchart['nodes'] } = current ?? {
      order: asWritten,
      nodes: chart.nodes,
    };
    const order = [...start.order];
    for (let swaps = 1 + (i % 3); swaps > 0; swaps--) {
      const [a, b] = [pick(), pick()];
      [order[a], order[b]] = [order[b], order[a]];
    }
    await attempt(order, start.nodes);
  }
  return best;
}
