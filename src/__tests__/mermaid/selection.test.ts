import { duplicateElements } from 'src/services/mermaid/flowchart.duplicate';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import {
  manyIntent,
  moveManyInto,
  removeMany,
  reorderMany,
  rootsOf,
  wrapMany,
} from 'src/services/mermaid/flowchart.selection';
import { describe, expect, it } from 'vitest';

function parse(code: string) {
  const result = parseFlowchart(code);
  if (!result.ok) throw new Error(`rejected: ${JSON.stringify(result)}`);
  return result.chart;
}

describe('several selected elements', () => {
  const chart = parse(
    'flowchart TD\n    a\n    b\n    c\n    subgraph g\n        d\n    end\n    a --> b\n    b --> c\n'
  );

  it('leaves out what a selected frame already holds', () => {
    expect(rootsOf(chart, ['g', 'd', 'a', 'gone'])).toEqual(['g', 'a']);
  });

  it('copies them together with the links between them', () => {
    const copy = duplicateElements(chart, ['a', 'b'])!;
    expect(copy.ids).toEqual(['n1', 'n2']);
    expect(copy.chart.edges.slice(2)).toMatchObject([{ source: 'n1', target: 'n2' }]);
  });

  it('removes them, a frame with its content', () => {
    const next = removeMany(chart, ['a', 'g']);
    expect(next.nodes.map((node) => node.id)).toEqual(['b', 'c']);
    expect(next.subgraphs).toEqual([]);
    expect(next.edges).toMatchObject([{ source: 'b', target: 'c' }]);
  });

  it('moves them into a frame in one step', () => {
    const next = moveManyInto(chart, ['a', 'b'], 'g')!;
    expect(
      next.nodes
        .filter((node) => node.subgraph == 'g')
        .map((n) => n.id)
        .sort()
    ).toEqual(['a', 'b', 'd']);
  });

  it('puts a new frame around them', () => {
    const wrapped = wrapMany(chart, ['a', 'd'], 'Mới')!;
    expect(wrapped.chart.subgraphs.at(-1)).toMatchObject({ id: wrapped.id, title: 'Mới' });
    expect(
      wrapped.chart.nodes
        .filter((n) => n.subgraph == wrapped.id)
        .map((n) => n.id)
        .sort()
    ).toEqual(['a', 'd']);
  });

  it('reorders them as a block', () => {
    const flat = parse('flowchart TD\n    a\n    b\n    c\n    d\n');
    const ids = (after: boolean, sibling: string) =>
      reorderMany(flat, ['b', 'a'], sibling, after).nodes.map((node) => node.id);
    expect(ids(true, 'd')).toEqual(['c', 'd', 'a', 'b']);
    expect(ids(false, 'd')).toEqual(['c', 'a', 'b', 'd']);
  });

  it('reads a drop as a move, a reorder or nothing', () => {
    const flat = parse('flowchart TD\n    a\n    b\n    c\n    subgraph g\n        d\n    end\n');
    const ids = ['a', 'b'];
    expect(manyIntent(flat, ids, { type: 'node', id: 'd' })).toEqual({ kind: 'move', frame: 'g' });
    expect(manyIntent(flat, ids, { type: 'node', id: 'c', after: true })).toEqual({
      kind: 'reorder',
      sibling: 'c',
      after: true,
    });
    expect(manyIntent(flat, ids, { type: 'node', id: 'a' })).toBeNull();
    expect(manyIntent(flat, ids, null)).toBeNull();
  });
});
