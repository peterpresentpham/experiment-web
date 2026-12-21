import { TFlowchart, TFlowShape, TMermaidTab } from 'src/types/mermaid.type';
import { addNode } from './flowchart.edit';
import { GROUP_CLASS } from './flowchart.groups';
import { parseFlowchart } from './flowchart.parse';
import { rulesOf } from './flowchart.style';
import { nodeName } from './node-notes';

/**
 * The diagrams of a project stay apart in its file, each one whole. The app ties them together
 * by node id: a shape whose id starts with `shared_`, such as `shared_policy1`, is one component
 * on every page that draws that id. Other ids belong to their page, even when another page uses
 * the same one: ids written by hand, such as `APP`, often mean different things on each page.
 */

type TTab = Pick<TMermaidTab, 'id' | 'code'>;

export type TComponentPlace = { tabId: string; nodeId: string };

export type TComponent = {
  /** The id shared by its shapes, or that of its only shape when it is not shared. */
  id: string;
  isShared: boolean;
  /** What it is called: the first line of its label. */
  name: string;
  /** Label, shape and style where it is first drawn. */
  label: string;
  shape: TFlowShape;
  rules: string[];
  places: TComponentPlace[];
};

const SHARED_PREFIX = 'shared_';

/** Whether an id names a component shared between pages, rather than a shape of one page. */
export const isSharedId = (id: string) =>
  id.startsWith(SHARED_PREFIX) && id.length > SHARED_PREFIX.length;

function chartOf(tab: TTab) {
  const parsed = tab.code ? parseFlowchart(tab.code) : null;
  return parsed?.ok ? parsed.chart : null;
}

/**
 * The components of every flowchart page, in the order of the pages, then of their shapes:
 * one for each shared id, and one for each shape of a page that is not shared.
 */
export function componentsOf(tabs: TTab[]): TComponent[] {
  const shared = new Map<string, TComponent>();
  const result: TComponent[] = [];
  for (const tab of tabs) {
    const chart = chartOf(tab);
    if (!chart) continue;
    for (const node of chart.nodes) {
      if (node.className === GROUP_CLASS) continue;
      const place = { tabId: tab.id, nodeId: node.id };
      const isShared = isSharedId(node.id);
      const known = isShared ? shared.get(node.id) : undefined;
      if (known) {
        known.places.push(place);
        continue;
      }
      const component = {
        id: node.id,
        isShared,
        name: nodeName(node.label),
        label: node.label,
        shape: node.shape,
        rules: rulesOf(chart, node.id).map((rule) => rule.trim()),
        places: [place],
      };
      if (isShared) shared.set(node.id, component);
      result.push(component);
    }
  }
  return result;
}

/** The shared components not drawn on the page `tabId`, to give one of its shapes the id of. */
export function sharedElsewhere(components: TComponent[], tabId: string) {
  return components.filter(
    (item) => item.isShared && !item.places.some((place) => place.tabId === tabId)
  );
}

/** The pages other than `tabId` that draw the component of a shared id. */
export function otherPlaces(components: TComponent[], id: string, tabId: string) {
  if (!isSharedId(id)) return [];
  const component = components.find((item) => item.isShared && item.id === id);
  return component?.places.filter((place) => place.tabId !== tabId) ?? [];
}

/**
 * A new shared id made from a shape's name, used by nothing on any page: lowercase ASCII words
 * joined by `_`, such as `shared_iam_user1` for "IAM user1".
 */
export function sharedIdFor(name: string, tabs: TTab[]) {
  const used = new Set(
    tabs.flatMap((tab) => {
      const chart = chartOf(tab);
      return chart ? [...chart.nodes, ...chart.subgraphs].map((item) => item.id) : [];
    })
  );
  const words = name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  const base = `${SHARED_PREFIX}${words || 'node'}`;
  let id = base;
  for (let index = 2; used.has(id); index++) id = `${base}_${index}`;
  return id;
}

const STATEMENT = /^(style|class|click)\s+(\S+)(\s.*)?$/;

/** Gives a node another id, in its links and in the statements that name it. */
export function renameNode(chart: TFlowchart, from: string, to: string): TFlowchart {
  const rename = (id: string) => (id === from ? to : id);
  return {
    ...chart,
    nodes: chart.nodes.map((node) => (node.id === from ? { ...node, id: to } : node)),
    edges: chart.edges.map((edge) => ({
      ...edge,
      source: rename(edge.source),
      target: rename(edge.target),
    })),
    directives: chart.directives.map((directive) => {
      const match = STATEMENT.exec(directive);
      if (!match) return directive;
      const [, keyword, targets, rest = ''] = match;
      return `${keyword} ${targets.split(',').map(rename).join(',')}${rest}`;
    }),
  };
}

/**
 * Draws a component on a chart as it looks where it was first drawn. A shared one keeps its id,
 * and is only pointed at when the chart already has it; a shape of another page is copied with
 * an id of this page. Its style is written out, so the page needs no class defined elsewhere.
 */
export function addComponent(chart: TFlowchart, component: TComponent, near?: string) {
  if (component.isShared && chart.nodes.some((node) => node.id === component.id))
    return { id: component.id, chart, isNew: false };
  const added = addNode(chart, { shape: component.shape, label: component.label, near });
  const id = component.isShared ? component.id : added.id;
  const placed = component.isShared ? renameNode(added.chart, added.id, id) : added.chart;
  const directives = component.rules.length
    ? [...placed.directives, `style ${id} ${component.rules.join(',')}`]
    : placed.directives;
  return { id, chart: { ...placed, directives }, isNew: true };
}
