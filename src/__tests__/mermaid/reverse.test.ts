import { anchorOf, reverseEdge } from 'src/services/mermaid/flowchart.edit';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { describe, expect, it } from 'vitest';

function parse(code: string) {
  const result = parseFlowchart(code);
  if (!result.ok) throw new Error(`rejected: ${JSON.stringify(result)}`);
  return result.chart;
}

describe('reverseEdge', () => {
  const chart = parse('flowchart TD\n    a --> b\n');

  it('adds a hidden link that keeps the old order', () => {
    const { chart: next, index } = reverseEdge(chart, 0);
    expect(next.edges).toMatchObject([
      { source: 'a', target: 'b', line: 'invisible' },
      { source: 'b', target: 'a', line: 'solid' },
    ]);
    expect(anchorOf(next, index)).toBe(0);
  });

  it('is undone exactly by reversing again', () => {
    const once = reverseEdge(chart, 0);
    expect(reverseEdge(once.chart, once.index).chart).toEqual(chart);
  });

  it('declares the old source first', () => {
    const later = parse('flowchart TD\n    b\n    a\n    a --> b\n');
    expect(reverseEdge(later, 0).chart.nodes.map((node) => node.id)).toEqual(['a', 'b']);
  });

  it('keeps link styles on the links they belonged to', () => {
    const styled = parse('flowchart TD\n    a --> b\n    b --> c\n    linkStyle 1 stroke:red\n');
    const once = reverseEdge(styled, 0);
    expect(once.chart.directives).toEqual(['linkStyle 2 stroke:red']);
    expect(reverseEdge(once.chart, once.index).chart.directives).toEqual(styled.directives);
  });
});
