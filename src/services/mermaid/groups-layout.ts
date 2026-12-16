import { TFlowchart, TFlowEdge, TFlowNode } from 'src/types/mermaid.type';
import { edgeDomIds } from './diagram-dom';
import { removeElements } from './flowchart.edit';
import { groupsOf, isMembership, TGroup } from './flowchart.groups';

// To draw groups as areas, Mermaid lays out a variant of the chart that only this editor sees:
// the group nodes and their dotted links are left out, the members stand in one row in an order
// that keeps the members of each group together, and a link to a group goes to one of its members.
// The code itself is never changed. `groups-svg.ts` then draws the areas and puts the links back.

/** Prefix of the unseen frames that hold the rows of members. */
export const ROW_FRAME = '__group_row_';

export type TGroupLayout = {
  /** What Mermaid draws. */
  chart: TFlowchart;
  /** The groups drawn as areas, members in row order. */
  groups: TGroup[];
  /** For each link of the variant: its index and Mermaid id in the code, and the groups at its ends. */
  edges: { index: number; domId: string; source?: string; target?: string }[];
  /** Mermaid ids of the variant's links, and of the same links in the code. */
  renamed: Map<string, string>;
};

function permutations<T>(items: T[]): T[][] {
  if (items.length < 2) return [items];
  return items.flatMap((item, index) =>
    permutations(items.filter((_, other) => other != index)).map((rest) => [item, ...rest])
  );
}

/** Beyond this many distinct combinations of groups, trying every order takes too long. */
const MAX_KINDS = 7;

/**
 * An order of the nodes in which the members of each group stand together, as far as it goes.
 * Nodes in the same groups move as one; among equally good orders, the closest to the code wins.
 */
export function orderMembers(nodes: TFlowNode[], groups: TGroup[]) {
  const kinds = new Map<string, TFlowNode[]>();
  for (const node of nodes) {
    const key = groups.map((group) => (group.members.includes(node.id) ? 1 : 0)).join('');
    kinds.set(key, [...(kinds.get(key) ?? []), node]);
  }
  const keys = [...kinds.keys()];
  if (keys.length > MAX_KINDS) return nodes;
  const breaks = (order: string[]) =>
    groups.reduce(
      (total, _, index) =>
        total +
        order.filter((key, at) => key[index] == '1' && order[at - 1]?.[index] != '1').length,
      0
    );
  const flatten = (order: string[]) => order.flatMap((key) => kinds.get(key)!);
  const moved = (order: string[]) => {
    const at = flatten(order).map((node) => nodes.indexOf(node));
    return at.reduce(
      (total, value, index) => total + at.slice(index + 1).filter((next) => next < value).length,
      0
    );
  };
  let best = { order: keys, breaks: breaks(keys), moved: moved(keys) };
  for (const order of permutations(keys)) {
    const found = { order, breaks: breaks(order), moved: moved(order) };
    if (found.breaks < best.breaks || (found.breaks == best.breaks && found.moved < best.moved)) {
      best = found;
    }
  }
  return flatten(best.order);
}

/** The variant of the chart to lay out. Groups in `asNodes` stay drawn as nodes. */
export function groupLayout(
  chart: TFlowchart,
  asNodes: Set<string> = new Set()
): TGroupLayout | null {
  const all = groupsOf(chart).filter((group) => group.members.length > 0 && !asNodes.has(group.id));
  if (all.length == 0) return null;
  const ids = new Set(all.map((group) => group.id));
  const memberIds = new Set(all.flatMap((group) => group.members));
  const nodes = orderMembers(
    chart.nodes.filter((node) => memberIds.has(node.id)),
    all
  );
  const groups = all.map((group) => ({
    ...group,
    members: nodes.flatMap((node) => (group.members.includes(node.id) ? [node.id] : [])),
  }));
  // The member in the middle keeps a link to the group next to the group's area.
  const middle = new Map(
    groups.map((group) => [group.id, group.members[Math.floor(group.members.length / 2)]])
  );

  const byId = new Map(groups.map((group) => [group.id, group]));
  // Membership is what the areas show. A link between a group and its own member, or between two
  // groups standing on the same member, has nowhere to go.
  const dropped: number[] = [];
  const edges: TFlowEdge[] = chart.edges.map((edge, index) => {
    const source = middle.get(edge.source) ?? edge.source;
    const target = middle.get(edge.target) ?? edge.target;
    const isGone =
      (byId.has(edge.source) && isMembership(chart, edge)) ||
      !!byId.get(edge.source)?.members.includes(edge.target) ||
      !!byId.get(edge.target)?.members.includes(edge.source) ||
      (source == target && edge.source != edge.target);
    if (isGone) dropped.push(index);
    return { ...edge, source, target };
  });
  let variant = removeElements({ ...chart, edges }, [], dropped);
  variant = removeElements(variant, [...ids], []);

  // One unseen row per frame, so that no member is pulled out of the frame it is in.
  const rows = new Map<string | undefined, string>();
  for (const node of nodes) {
    if (!rows.has(node.subgraph)) rows.set(node.subgraph, `${ROW_FRAME}${rows.size + 1}`);
  }
  const order = new Map(nodes.map((node, index) => [node.id, index]));
  const inRow = (node: TFlowNode) => order.has(node.id);
  variant = {
    ...variant,
    nodes: [
      ...variant.nodes.filter((node) => !inRow(node)),
      ...variant.nodes
        .filter(inRow)
        .sort((a, b) => order.get(a.id)! - order.get(b.id)!)
        .map((node) => ({ ...node, subgraph: rows.get(node.subgraph) })),
    ],
    subgraphs: [
      ...variant.subgraphs,
      ...[...rows].map(([parent, id]) => ({ id, title: ' ', direction: 'TB', parent })),
    ],
    directives: [
      ...variant.directives,
      ...[...rows.values()].map((id) => `style ${id} fill:transparent,stroke:transparent`),
    ],
  };

  const remaining = chart.edges.flatMap((_, index) => (dropped.includes(index) ? [] : [index]));
  const before = edgeDomIds(chart);
  const after = edgeDomIds(variant);
  return {
    chart: variant,
    groups,
    edges: remaining.map((index) => ({
      index,
      domId: before[index],
      source: ids.has(chart.edges[index].source) ? chart.edges[index].source : undefined,
      target: ids.has(chart.edges[index].target) ? chart.edges[index].target : undefined,
    })),
    renamed: new Map(remaining.map((index, at) => [after[at], before[index]])),
  };
}
