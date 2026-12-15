import { TFlowLine, TFlowShape, TFlowTip } from 'src/types/mermaid.type';

/** Opening and closing brackets of every node shape, longest openers first. */
export const SHAPE_BRACKETS: ReadonlyArray<[string, string, TFlowShape]> = [
  ['(((', ')))', 'doublecircle'],
  ['([', '])', 'stadium'],
  ['[[', ']]', 'subroutine'],
  ['[(', ')]', 'cylinder'],
  ['((', '))', 'circle'],
  ['{{', '}}', 'hexagon'],
  ['[/', '/]', 'leanRight'],
  ['[/', '\\]', 'trapezoid'],
  ['[\\', '\\]', 'leanLeft'],
  ['[\\', '/]', 'trapezoidAlt'],
  ['[', ']', 'rect'],
  ['(', ')', 'round'],
  ['{', '}', 'diamond'],
  ['>', ']', 'asymmetric'],
];

export const TIP_BY_CHAR: Record<string, TFlowTip> = { '>': 'arrow', o: 'circle', x: 'cross' };
export const TAIL_BY_CHAR: Record<string, TFlowTip> = { '<': 'arrow', o: 'circle', x: 'cross' };

export function lineOfLink(body: string): TFlowLine {
  if (body.startsWith('~')) return 'invisible';
  if (body.startsWith('=')) return 'thick';
  return body.includes('.') ? 'dotted' : 'solid';
}
