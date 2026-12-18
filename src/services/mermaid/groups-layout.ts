import { TFlowchart, TFlowEdge, TFlowNode } from 'src/types/mermaid.type';
import { edgeDomIds } from './diagram-dom';
import { removeElements } from './flowchart.edit';
import { groupsOf, isMembership, TGroup } from './flowchart.groups';
import type { TRow } from './untangle';

// To draw groups as areas, Mermaid lays out a variant of the chart that only this editor sees:
// the group nodes and their dotted links are left out, the members of groups that share any stand in
// one row, in an order that keeps the members of each group together, and a link to a group goes to one of its members.
// The code itself is never changed. `groups-svg.ts` then draws the areas and puts the links back.

/** Prefix of the unseen frames that hold the rows of members. */
export const ROW_FRAME = '__group_row_';

/** Prefix of the unseen shapes that hold a row together, see `withAnchors`. */
export const ANCHOR = '__group_anchor_';

export type TGroupLayout = {
  /** What Mermaid draws. */
  chart: TFlowchart;
  /** The groups drawn as areas, members in row order. */
  groups: TGroup[];
  /** Members of groups that share some, in an order that keeps each group together. */
  rows: TRow[];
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

/** For each member, the number of its cluster: groups that share members, directly or in a chain. */
export function clustersOf(groups: TGroup[]) {
  const clusters: Set<string>[] = [];
  for (const { members } of groups) {
    const joined = new Set(members);
    for (let at = clusters.length - 1; at >= 0; at--) {
      if (!members.some((id) => clusters[at].has(id))) continue;
      clusters[at].forEach((id) => joined.add(id));
      clusters.splice(at, 1);
    }
    clusters.push(joined);
  }
  return new Map(clusters.flatMap((ids, at) => [...ids].map((id) => [id, at] as const)));
}

/** One row per cluster of groups. Its blocks are members in the same groups. */
function sharedRows(nodes: TFlowNode[], groups: TGroup[], clusters: Map<string, number>): TRow[] {
  const sizes = new Map<number, number>();
  for (const { members } of groups) {
    const cluster = clusters.get(members[0])!;
    sizes.set(cluster, (sizes.get(cluster) ?? 0) + 1);
  }
  const groupsWith = (id: string) =>
    groups.flatMap((group) => (group.members.includes(id) ? [group.id] : [])).join('\n');
  return [...sizes].flatMap(([cluster, size]) => {
    if (size < 2) return [];
    const row: TRow = [];
    for (const { id } of nodes) {
      if (clusters.get(id) != cluster) continue;
      const block = row.at(-1);
      if (block && groupsWith(block[0]) == groupsWith(id)) block.push(id);
      else row.push([id]);
    }
    return [row];
  });
}

/**
 * ELK lays out shapes without a path between them apart, in an order of its own. An unseen shape
 * linked to every member of a row makes them one piece, which keeps the order it is given.
 * `groups-svg.ts` takes these shapes out of the drawing again.
 */
export function withAnchors({ chart, rows }: TGroupLayout): TFlowchart {
  const frameOf = new Map(chart.nodes.map((node) => [node.id, node.subgraph]));
  const anchors = rows.map((row, index) => ({ id: `${ANCHOR}${index + 1}`, row: row.flat() }));
  return {
    ...chart,
    nodes: [
      ...chart.nodes,
      ...anchors.map(({ id, row }): TFlowNode => ({
        id,
        label: ' ',
        shape: 'rect',
        subgraph: frameOf.get(row[0]),
      })),
    ],
    // At the end, so that the links of the code keep their numbers.
    edges: [
      ...chart.edges,
      ...anchors.flatMap(({ id, row }) =>
        row.map((target): TFlowEdge => ({
          source: id,
          target,
          line: 'invisible',
          head: 'none',
          tail: 'none',
          label: '',
          length: 1,
        }))
      ),
    ],
  };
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

  // Each cluster has its own unseen row, which keeps everything else out of its areas. It has one
  // per frame, so that no member is pulled out of the frame it is in.
  const clusters = clustersOf(groups);
  const rowKey = (node: TFlowNode) => `${clusters.get(node.id)}:${node.subgraph ?? ''}`;
  const rows = new Map<string, { id: string; parent?: string }>();
  for (const node of nodes) {
    if (rows.has(rowKey(node))) continue;
    rows.set(rowKey(node), { id: `${ROW_FRAME}${rows.size + 1}`, parent: node.subgraph });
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
        .map((node) => ({ ...node, subgraph: rows.get(rowKey(node))!.id })),
    ],
    subgraphs: [
      ...variant.subgraphs,
      ...[...rows.values()].map(({ id, parent }) => ({ id, title: ' ', direction: 'TB', parent })),
    ],
    directives: [
      ...variant.directives,
      ...[...rows.values()].map(({ id }) => `style ${id} fill:transparent,stroke:transparent`),
    ],
  };

  const remaining = chart.edges.flatMap((_, index) => (dropped.includes(index) ? [] : [index]));
  const before = edgeDomIds(chart);
  const after = edgeDomIds(variant);
  return {
    chart: variant,
    groups,
    rows: sharedRows(nodes, groups, clusters),
    edges: remaining.map((index) => ({
      index,
      domId: before[index],
      source: ids.has(chart.edges[index].source) ? chart.edges[index].source : undefined,
      target: ids.has(chart.edges[index].target) ? chart.edges[index].target : undefined,
    })),
    renamed: new Map(remaining.map((index, at) => [after[at], before[index]])),
  };
}
