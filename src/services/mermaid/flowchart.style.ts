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

export function colorOf(chart: TFlowchart, id: string): TNodeColor | null {
  const fill = chart.directives
    .map(parseStyle)
    .filter((style) => style?.targets.includes(id))
    .flatMap((style) => style!.rules)
    .map((rule) => /^\s*fill\s*:\s*(\S+)/.exec(rule)?.[1])
    .filter(Boolean)
    .pop();
  const colors = Object.keys(NODE_COLORS) as TNodeColor[];
  return colors.find((color) => NODE_COLORS[color].fill == fill) ?? null;
}

/**
 * Writes a `style` statement for a node or a frame, or takes its colour away. Other rules on it,
 * such as a border width, are kept, and so are the other targets of a shared statement.
 */
export function setColor(chart: TFlowchart, id: string, color: TNodeColor | null): TFlowchart {
  const kept: string[] = [];
  const directives = chart.directives.flatMap((directive) => {
    const style = parseStyle(directive);
    if (!style?.targets.includes(id)) return [directive];
    kept.push(...style.rules.filter((rule) => !COLOR_PROPERTY.test(rule)));
    const others = style.targets.filter((target) => target != id);
    return others.length > 0 ? [`style ${others.join(',')} ${style.rules.join(',')}`] : [];
  });
  const rules = color
    ? [
        `fill:${NODE_COLORS[color].fill}`,
        `stroke:${NODE_COLORS[color].stroke}`,
        `color:${TEXT_COLOR}`,
        ...kept,
      ]
    : kept;
  if (rules.length > 0) directives.push(`style ${id} ${rules.join(',')}`);
  return { ...chart, directives };
}
