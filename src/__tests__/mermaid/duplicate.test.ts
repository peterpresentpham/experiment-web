import { duplicateElement } from 'src/services/mermaid/flowchart.duplicate';
import { TFlowchart } from 'src/types/mermaid.type';
import { describe, expect, it } from 'vitest';

const link = { line: 'solid', head: 'arrow', tail: 'none', label: '', length: 1 } as const;
const chart: TFlowchart = {
  keyword: 'flowchart',
  direction: 'TB',
  preamble: [],
  nodes: [
    { id: 'a', label: 'A', shape: 'diamond', subgraph: 'inner' },
    { id: 'b', label: 'B', shape: 'rect', subgraph: 'outer' },
    { id: 'c', label: 'C', shape: 'rect' },
  ],
  edges: [
    { ...link, source: 'a', target: 'b' },
    { ...link, source: 'b', target: 'c' },
  ],
  subgraphs: [
    { id: 'inner', title: 'Inner', parent: 'outer' },
    { id: 'outer', title: 'Outer' },
  ],
  directives: ['style a,c fill:#f00'],
};

describe('duplicateElement', () => {
  it('copies a node with its shape, frame and colour, without its links', () => {
    const result = duplicateElement(chart, 'a')!;
    expect(result.chart.nodes.at(-1)).toEqual({
      id: 'n1',
      label: 'A',
      shape: 'diamond',
      subgraph: 'inner',
    });
    expect(result.chart.edges).toEqual(chart.edges);
    expect(result.chart.directives).toEqual(['style a,c fill:#f00', 'style n1 fill:#f00']);
  });

  it('copies a frame with what is inside and the links between them', () => {
    const { id, chart: next } = duplicateElement(chart, 'outer')!;
    expect(id).toBe('g2');
    expect(next.subgraphs.slice(2)).toEqual([
      { id: 'g1', title: 'Inner', parent: 'g2' },
      { id: 'g2', title: 'Outer', parent: undefined },
    ]);
    expect(next.nodes.slice(3).map((node) => node.subgraph)).toEqual(['g1', 'g2']);
    expect(next.edges.slice(2)).toEqual([{ ...link, source: 'n1', target: 'n2' }]);
  });

  it('does nothing for an unknown id', () => {
    expect(duplicateElement(chart, 'missing')).toBeNull();
  });
});
