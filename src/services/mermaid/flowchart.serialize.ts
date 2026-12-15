import { TFlowchart, TFlowEdge, TFlowNode, TFlowTip } from 'src/types/mermaid.type';
import { SHAPE_BRACKETS } from './flowchart.syntax';

const INDENT = '    ';

function encodeLabel(label: string) {
  // An empty quoted label is a syntax error in Mermaid.
  return (label || ' ').replace(/"/g, '#quot;').replace(/\r?\n/g, '<br/>');
}

function writeNode(node: TFlowNode) {
  const suffix = node.className ? `:::${node.className}` : '';
  if (node.shape == 'rect' && node.label == node.id) return `${node.id}${suffix}`;
  const [open, close] = SHAPE_BRACKETS.find(([, , shape]) => shape == node.shape)!;
  return `${node.id}${open}"${encodeLabel(node.label)}"${close}${suffix}`;
}

const HEAD_CHARS: Record<TFlowTip, string> = { none: '', arrow: '>', circle: 'o', cross: 'x' };
const TAIL_CHARS: Record<TFlowTip, string> = { none: '', arrow: '<', circle: 'o', cross: 'x' };

function writeLink({ line, head, tail, length }: TFlowEdge) {
  if (line == 'invisible') return '~'.repeat(length + 2);
  const prefix = TAIL_CHARS[tail];
  const tip = HEAD_CHARS[head];
  if (line == 'dotted') return `${prefix}-${'.'.repeat(length)}-${tip}`;
  const dash = line == 'thick' ? '=' : '-';
  return `${prefix}${dash.repeat(length + (tip ? 1 : 2))}${tip}`;
}

function writeEdge(edge: TFlowEdge) {
  const label = edge.label ? `|"${encodeLabel(edge.label)}"|` : '';
  // The spaces keep an `o` or `x` tip from being read as part of a node id.
  return `${edge.source} ${writeLink(edge)}${label} ${edge.target}`;
}

export function serializeFlowchart(chart: TFlowchart) {
  const direction = chart.direction == 'TB' ? 'TD' : chart.direction;
  const lines = [...chart.preamble, `${chart.keyword} ${direction}`];

  function writeGroup(parent: string | undefined, depth: number) {
    const indent = INDENT.repeat(depth);
    for (const node of chart.nodes) {
      if (node.subgraph == parent) lines.push(`${indent}${writeNode(node)}`);
    }
    for (const subgraph of chart.subgraphs) {
      if (subgraph.parent != parent) continue;
      const title =
        subgraph.title == subgraph.id ? '' : `["${encodeLabel(subgraph.title || ' ')}"]`;
      lines.push(`${indent}subgraph ${subgraph.id}${title}`);
      if (subgraph.direction) lines.push(`${indent}${INDENT}direction ${subgraph.direction}`);
      writeGroup(subgraph.id, depth + 1);
      lines.push(`${indent}end`);
    }
  }

  writeGroup(undefined, 1);
  for (const edge of chart.edges) lines.push(`${INDENT}${writeEdge(edge)}`);
  for (const directive of chart.directives) lines.push(`${INDENT}${directive}`);

  return `${lines.join('\n')}\n`;
}
