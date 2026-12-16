import {
  arrangeFrame,
  arrangementOf,
  canArrange,
  reorderNode,
} from 'src/services/mermaid/flowchart.arrange';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { describe, expect, it } from 'vitest';

function parse(code: string) {
  const result = parseFlowchart(code);
  if (!result.ok) throw new Error(`rejected: ${JSON.stringify(result)}`);
  return result.chart;
}

describe('frame arrangement', () => {
  const unlinked = parse('flowchart TD\n    subgraph g\n        a\n        b\n    end\n');
  const linked = parse('flowchart TD\n    subgraph g\n        a --> b\n    end\n');

  it.each([
    [unlinked, 'row', 'LR'],
    [unlinked, 'column', 'TB'],
    [linked, 'row', 'LR'],
    [linked, 'column', 'TB'],
  ] as const)('picks the direction that gives a %#', (chart, arrangement, direction) => {
    const next = arrangeFrame(chart, 'g', arrangement);
    expect(next.subgraphs[0].direction).toBe(direction);
    expect(arrangementOf(next, 'g')).toBe(arrangement);
  });

  it('chains unlinked shapes with invisible links first', () => {
    const next = arrangeFrame(
      parse('flowchart TD\n    subgraph g\n        a\n        b\n        c\n    end\n'),
      'g',
      'row'
    );
    expect(next.edges.map((edge) => `${edge.source}~${edge.target}:${edge.line}`)).toEqual([
      'a~b:invisible',
      'b~c:invisible',
    ]);
    // Arranging again adds nothing more.
    expect(arrangeFrame(next, 'g', 'column').edges).toHaveLength(2);
  });

  it('is not offered once something inside is linked to the outside', () => {
    expect(canArrange(linked, 'g')).toBe(true);
    expect(
      canArrange(parse('flowchart TD\n    subgraph g\n        a\n    end\n    a --> z\n'), 'g')
    ).toBe(false);
  });
});

describe('reorderNode', () => {
  it('moves the declaration before or after the sibling', () => {
    const chart = parse('flowchart TD\n    a\n    b\n    c\n');
    expect(reorderNode(chart, 'c', 'a', false).nodes.map((n) => n.id)).toEqual(['c', 'a', 'b']);
    expect(reorderNode(chart, 'a', 'b', true).nodes.map((n) => n.id)).toEqual(['b', 'a', 'c']);
  });

  it('moves the links from a shared parent, and their styles with them', () => {
    const chart = parse('flowchart TD\n    a --> b\n    a --> c\n    linkStyle 0 stroke:red\n');
    const next = reorderNode(chart, 'c', 'b', false);
    expect(next.edges.map((edge) => edge.target)).toEqual(['c', 'b']);
    expect(next.directives).toEqual(['linkStyle 1 stroke:red']);
  });
});
