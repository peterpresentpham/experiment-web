import { TFlowchart, TFlowEdge } from 'src/types/mermaid.type';

import { ancestorsOf, updateFrame } from './flowchart.frames';

export type TArrangement = 'row' | 'column';

const isInside = (chart: TFlowchart, id: string, frame: string) =>
  ancestorsOf(chart, id).includes(frame);

/** Mermaid ignores the direction of a frame once something in it is linked to the outside. */
export function canArrange(chart: TFlowchart, frame: string) {
  return chart.edges.every((edge) => {
    if (edge.source == frame || edge.target == frame) return true;
    return isInside(chart, edge.source, frame) == isInside(chart, edge.target, frame);
  });
}

/**
 * The direction that lays a frame's content out as a row or a column. A direction is the way ranks
 * follow each other: linked shapes go along it, unlinked ones share a rank and go across it.
 */
function directionFor(chart: TFlowchart, frame: string, arrangement: TArrangement) {
  const isLinked = chart.edges.some(
    (edge) => isInside(chart, edge.source, frame) && isInside(chart, edge.target, frame)
  );
  return (arrangement == 'row') == isLinked ? 'LR' : 'TB';
}

export function arrangementOf(chart: TFlowchart, frame: string): TArrangement | null {
  const direction = chart.subgraphs.find((item) => item.id == frame)?.direction;
  if (!direction) return null;
  const isHorizontal = direction == 'LR' || direction == 'RL';
  return isHorizontal == (directionFor(chart, frame, 'row') == 'LR') ? 'row' : 'column';
}

/**
 * Lines up a frame's content as a row or a column. ELK, which draws this page, stacks unlinked
 * shapes whatever the frame's direction says, so unlinked shapes are first chained by invisible
 * links (`a ~~~ b`): linked shapes follow the direction in every layout, GitHub's too.
 */
export function arrangeFrame(chart: TFlowchart, frame: string, arrangement: TArrangement) {
  const isLinked = chart.edges.some(
    (edge) => isInside(chart, edge.source, frame) && isInside(chart, edge.target, frame)
  );
  const children = chart.nodes.filter((node) => node.subgraph == frame).map((node) => node.id);
  const chained: TFlowchart =
    isLinked || children.length < 2
      ? chart
      : {
          ...chart,
          // Added at the end, so that `linkStyle` numbers stay right.
          edges: [
            ...chart.edges,
            ...children.slice(1).map((target, index): TFlowEdge => ({
              source: children[index],
              target,
              line: 'invisible',
              head: 'none',
              tail: 'none',
              label: '',
              length: 1,
            })),
          ],
        };
  return updateFrame(chained, frame, { direction: directionFor(chained, frame, arrangement) });
}

export function reorderLinkStyle(directive: string, position: Map<number, number>) {
  return directive.replace(/^(linkStyle\s+)([\d,\s]+?)(\s+\S.*)$/, (_, keyword, list, rest) => {
    const indexes = (list as string).split(',').map(Number);
    return keyword + indexes.map((index) => position.get(index) ?? index).join(',') + rest;
  });
}

function moveNextTo<T>(items: T[], item: T, anchor: T, after: boolean) {
  const rest = items.filter((other) => other !== item);
  rest.splice(rest.indexOf(anchor) + (after ? 1 : 0), 0, item);
  return rest;
}

/**
 * Puts a node just before or just after a sibling. Mermaid orders unlinked nodes by declaration
 * and nodes linked from the same place by their links, so both orders change.
 */
export function reorderNode(chart: TFlowchart, id: string, sibling: string, after: boolean) {
  const node = chart.nodes.find((item) => item.id == id);
  const anchor = chart.nodes.find((item) => item.id == sibling);
  if (!node || !anchor || node == anchor) return chart;

  let edges: TFlowEdge[] = chart.edges;
  for (const edge of chart.edges) {
    if (edge.line == 'invisible') continue;
    const counterpart = chart.edges.find(
      (other) =>
        other.line != 'invisible' &&
        ((edge.target == id && other.target == sibling && other.source == edge.source) ||
          (edge.source == id && other.source == sibling && other.target == edge.target))
    );
    if (counterpart) edges = moveNextTo(edges, edge, counterpart, after);
  }
  const position = new Map(chart.edges.map((edge, index) => [index, edges.indexOf(edge)]));

  return {
    ...chart,
    nodes: moveNextTo(chart.nodes, node, anchor, after),
    edges,
    directives: chart.directives.map((directive) => reorderLinkStyle(directive, position)),
  };
}
