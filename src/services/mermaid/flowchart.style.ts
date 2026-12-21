import { TFlowchart } from 'src/types/mermaid.type';

/** Fill and border pairs. The text stays dark, so it reads on them in both themes. */
export const NODE_COLORS = {
  blue: { fill: '#dbeafe', stroke: '#2563eb' },
  green: { fill: '#dcfce7', stroke: '#16a34a' },
  yellow: { fill: '#fef9c3', stroke: '#ca8a04' },
  orange: { fill: '#ffedd5', stroke: '#ea580c' },
  red: { fill: '#fee2e2', stroke: '#dc2626' },
  purple: { fill: '#f3e8ff', stroke: '#9333ea' },
  gray: { fill: '#f1f5f9', stroke: '#64748b' },
} as const;

export type TNodeColor = keyof typeof NODE_COLORS;

const TEXT_COLOR = '#111827';
const COLOR_PROPERTY = /^\s*(fill|stroke|color)\s*:/;

function parseStyle(directive: string) {
  const match = /^style\s+(\S+)\s+(.+?);?$/.exec(directive);
  return match && { targets: match[1].split(','), rules: match[2].split(',') };
}

/** Classes of a node: its `:::name` and the `class` statements naming it. */
function classesOf(chart: TFlowchart, id: string) {
  const own = chart.nodes.find((node) => node.id == id)?.className;
  const listed = chart.directives.flatMap((directive) => {
    const match = /^class\s+(\S+)\s+(\S+?);?$/.exec(directive);
    return match && match[1].split(',').includes(id) ? [match[2]] : [];
  });
  return own ? [own, ...listed] : listed;
}

/** The rules that apply to an element: those of its classes, then its own, which win. */
export function rulesOf(chart: TFlowchart, id: string) {
  const classes = classesOf(chart, id);
  const fromClasses = chart.directives.flatMap((directive) => {
    const match = /^classDef\s+(\S+)\s+(.+?);?$/.exec(directive);
    return match && match[1].split(',').some((name) => classes.includes(name))
      ? match[2].split(',')
      : [];
  });
  const own = chart.directives
    .map(parseStyle)
    .filter((style) => style?.targets.includes(id))
    .flatMap((style) => style!.rules);
  return [...fromClasses, ...own];
}

function valueOf(chart: TFlowchart, id: string, property: 'fill' | 'stroke') {
  return rulesOf(chart, id)
    .map((rule) => new RegExp(`^\\s*${property}\\s*:\\s*(\\S+)`).exec(rule)?.[1])
    .filter(Boolean)
    .pop();
}

export const isTransparent = (chart: TFlowchart, id: string) =>
  valueOf(chart, id, 'fill') == 'transparent';

/** A transparent element has no fill to tell its colour by, so the border decides. */
export function colorOf(chart: TFlowchart, id: string): TNodeColor | null {
  const property = isTransparent(chart, id) ? 'stroke' : 'fill';
  const value = valueOf(chart, id, property);
  const colors = Object.keys(NODE_COLORS) as TNodeColor[];
  return colors.find((color) => NODE_COLORS[color][property] == value) ?? null;
}

/**
 * Replaces some rules of a node or a frame. Its other rules are kept, and so are the other targets
 * of a shared statement.
 */
function setRules(chart: TFlowchart, id: string, replaced: RegExp, added: string[]): TFlowchart {
  const kept: string[] = [];
  const directives = chart.directives.flatMap((directive) => {
    const style = parseStyle(directive);
    if (!style?.targets.includes(id)) return [directive];
    kept.push(...style.rules.filter((rule) => !replaced.test(rule)));
    const others = style.targets.filter((target) => target != id);
    return others.length > 0 ? [`style ${others.join(',')} ${style.rules.join(',')}`] : [];
  });
  const rules = [...added, ...kept];
  if (rules.length > 0) directives.push(`style ${id} ${rules.join(',')}`);
  return { ...chart, directives };
}

function colorRules(color: TNodeColor | null, clear: boolean) {
  // A transparent element keeps the theme's text colour: dark text would vanish in dark mode.
  if (clear) return ['fill:transparent', ...(color ? [`stroke:${NODE_COLORS[color].stroke}`] : [])];
  if (!color) return [];
  const { fill, stroke } = NODE_COLORS[color];
  return [`fill:${fill}`, `stroke:${stroke}`, `color:${TEXT_COLOR}`];
}

/** Gives a node or a frame a colour, or takes its colour away. Transparency stays as it is. */
export function setColor(chart: TFlowchart, id: string, color: TNodeColor | null) {
  return setRules(chart, id, COLOR_PROPERTY, colorRules(color, isTransparent(chart, id)));
}

/** Takes the fill of a node or a frame away, or puts it back. The border keeps its colour. */
export function setTransparent(chart: TFlowchart, id: string, clear: boolean) {
  return setRules(chart, id, COLOR_PROPERTY, colorRules(colorOf(chart, id), clear));
}

/** Dash patterns of the border; a solid one needs no rule. */
export const BORDERS = { solid: null, dashed: '6 4', dotted: '2 3' } as const;

export type TBorder = keyof typeof BORDERS;

const DASH_RULE = /^\s*stroke-dasharray\s*:\s*(.*?)\s*$/;

export function borderOf(chart: TFlowchart, id: string): TBorder {
  const dash = rulesOf(chart, id)
    .map((rule) => DASH_RULE.exec(rule)?.[1])
    .filter(Boolean)
    .pop();
  if (!dash || dash == 'none' || dash == '0') return 'solid';
  // A pattern written by hand counts as dashed.
  return dash == BORDERS.dotted ? 'dotted' : 'dashed';
}

export function setBorder(chart: TFlowchart, id: string, border: TBorder) {
  const dash = BORDERS[border];
  return setRules(chart, id, DASH_RULE, dash ? [`stroke-dasharray:${dash}`] : []);
}
