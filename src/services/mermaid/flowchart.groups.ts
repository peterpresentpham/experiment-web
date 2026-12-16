import { TFlowchart, TFlowEdge } from 'src/types/mermaid.type';
import { addNode, removeElements } from './flowchart.edit';
import { parseFlowchart } from './flowchart.parse';
import { serializeFlowchart } from './flowchart.serialize';
import { NODE_COLORS, setBorder, setColor, setTransparent, TNodeColor } from './flowchart.style';

// A group is an ordinary node of class `group`, and its members are the nodes it links to with a
// dotted line. That is plain Mermaid: any renderer, and anyone reading the code, gets the same
// meaning. This editor draws such a group as an area around its members instead (see
// `groups-svg.ts`), which is how sets that share members are easiest to see.

export const GROUP_CLASS = 'group';

export type TGroup = { id: string; label: string; members: string[] };

function classListed(chart: TFlowchart, id: string) {
  return chart.directives.some((directive) => {
    const match = /^class\s+(\S+)\s+(\S+)\s*;?$/.exec(directive);
    return match?.[2] == GROUP_CLASS && match[1].split(',').includes(id);
  });
}

export function isGroup(chart: TFlowchart, id: string) {
  const node = chart.nodes.find((item) => item.id == id);
  return !!node && (node.className == GROUP_CLASS || classListed(chart, id));
}

export function isMembership(chart: TFlowchart, edge: TFlowEdge) {
  return edge.line == 'dotted' && isGroup(chart, edge.source) && !isGroup(chart, edge.target);
}

/** Every group, with its members in the order their links are written. */
export function groupsOf(chart: TFlowchart): TGroup[] {
  return chart.nodes
    .filter((node) => isGroup(chart, node.id))
    .map((node) => ({
      id: node.id,
      label: node.label,
      members: [
        ...new Set(
          chart.edges
            .filter((edge) => edge.source == node.id && isMembership(chart, edge))
            .map((edge) => edge.target)
        ),
      ],
    }));
}

const memberEdge = (group: string, member: string, label: string): TFlowEdge => ({
  source: group,
  target: member,
  line: 'dotted',
  head: 'none',
  tail: 'none',
  label,
  length: 1,
});

const COLORS = Object.keys(NODE_COLORS) as TNodeColor[];

/** A new group around the given nodes: transparent, with a dashed border of its own colour. */
export function addGroup(chart: TFlowchart, ids: string[], title: string, memberLabel: string) {
  const members = ids.filter(
    (id) => chart.nodes.some((node) => node.id == id) && !isGroup(chart, id)
  );
  if (members.length == 0) return null;
  const color = COLORS[groupsOf(chart).length % COLORS.length];
  const added = addNode(chart, { shape: 'stadium', label: title, near: members[0] });
  let next: TFlowchart = {
    ...added.chart,
    nodes: added.chart.nodes.map((node) =>
      node.id == added.id ? { ...node, className: GROUP_CLASS } : node
    ),
    edges: [...added.chart.edges, ...members.map((id) => memberEdge(added.id, id, memberLabel))],
  };
  next = setTransparent(setColor(next, added.id, color), added.id, true);
  return { id: added.id, chart: setBorder(next, added.id, 'dashed') };
}

/** Puts a node into a group, or takes it out of the group. */
export function toggleMember(chart: TFlowchart, group: string, id: string, memberLabel: string) {
  const links = chart.edges.flatMap((edge, index) =>
    edge.source == group && edge.target == id && isMembership(chart, edge) ? [index] : []
  );
  if (links.length > 0) return removeElements(chart, [], links);
  return { ...chart, edges: [...chart.edges, memberEdge(group, id, memberLabel)] };
}

/** Adds a node to a group, unless it is in it already. */
export function joinGroup(chart: TFlowchart, group: string, id: string, memberLabel: string) {
  if (id == group || isGroup(chart, id)) return null;
  const isMember = groupsOf(chart).some((item) => item.id == group && item.members.includes(id));
  return isMember ? null : toggleMember(chart, group, id, memberLabel);
}

/** Copies of members join the groups of their originals. */
export function joinGroups(chart: TFlowchart, copies: Map<string, string>, memberLabel?: string) {
  const added = chart.edges.flatMap((edge) => {
    const copy = copies.get(edge.target);
    if (!copy || copies.has(edge.source) || !isMembership(chart, edge)) return [];
    return [{ ...edge, target: copy, label: memberLabel ?? edge.label }];
  });
  return added.length > 0 ? { ...chart, edges: [...chart.edges, ...added] } : chart;
}

// Before groups, this editor kept "regions" in comments (`%% region n1,n2 [from:p1] [transparent]
// [dashed|dotted] | Title`) and their members in a hidden subgraph `zones`. Such code is turned
// into groups once, when it is opened.

const OLD_REGION =
  /^\s*%%\s*region\s+([^|\s]+)((?:\s+(?:transparent|dashed|dotted|from:[^|\s]+))*)\s*\|\s*(.*?)\s*$/;
const OLD_FRAME = 'zones';

export const hasOldRegions = (code: string) =>
  code.split(/\r?\n/).some((line) => OLD_REGION.test(line));

export function migrateRegions(chart: TFlowchart, memberLabel: string): TFlowchart {
  const regions = chart.preamble.flatMap((line) => {
    const match = OLD_REGION.exec(line);
    if (!match) return [];
    const flags = match[2].trim().split(/\s+/);
    return [
      {
        title: match[3],
        members: match[1].split(',').filter((id) => chart.nodes.some((node) => node.id == id)),
        from:
          flags
            .find((flag) => flag.startsWith('from:'))
            ?.slice(5)
            .split(',') ?? [],
        isClear: flags.includes('transparent'),
        border:
          (['dashed', 'dotted'] as const).find((flag) => flags.includes(flag)) ??
          ('solid' as const),
      },
    ];
  });
  if (regions.length == 0) return chart;

  const home = chart.subgraphs.find((frame) => frame.id == OLD_FRAME)?.parent;
  let next: TFlowchart = {
    ...chart,
    preamble: chart.preamble.filter((line) => !OLD_REGION.test(line)),
    nodes: chart.nodes.map((node) =>
      node.subgraph == OLD_FRAME ? { ...node, subgraph: home } : node
    ),
    subgraphs: chart.subgraphs.filter((frame) => frame.id != OLD_FRAME),
    directives: chart.directives.filter(
      (line) => !new RegExp(`^style\\s+${OLD_FRAME}\\s`).test(line)
    ),
  };

  regions.forEach((region, index) => {
    if (region.members.length == 0) return;
    const added = addGroup(next, region.members, region.title, memberLabel);
    if (!added) return;
    const id = added.id;
    next = added.chart;
    // A link drawn up to the region was kept as a link to one of its members.
    next = {
      ...next,
      edges: next.edges.map((edge) =>
        region.from.includes(edge.source) && region.members.includes(edge.target)
          ? { ...edge, target: id }
          : edge
      ),
    };
    next = setTransparent(setColor(next, id, COLORS[index % COLORS.length]), id, region.isClear);
    next = setBorder(next, id, region.border);
  });
  // Several links from one source may now be the same link.
  const keys = next.edges.map((edge) => JSON.stringify(edge));
  const repeated = keys.flatMap((key, index) => (keys.indexOf(key) < index ? [index] : []));
  return repeated.length > 0 ? removeElements(next, [], repeated) : next;
}

/** The code with any regions of older versions turned into groups. */
export function withGroups(code: string, memberLabel: string) {
  if (!hasOldRegions(code)) return code;
  const parsed = parseFlowchart(code);
  return parsed.ok ? serializeFlowchart(migrateRegions(parsed.chart, memberLabel)) : code;
}
