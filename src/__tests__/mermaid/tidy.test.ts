import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { tangleOf, tidyChart } from 'src/services/mermaid/tidy';
import { TFlowchart } from 'src/types/mermaid.type';
import { describe, expect, it, vi } from 'vitest';

function parse(code: string) {
  const result = parseFlowchart(code);
  if (!result.ok) throw new Error('rejected');
  return result.chart;
}

const names = (chart: TFlowchart) => chart.edges.map((edge) => edge.source + edge.target);
/** Stands in for a drawing: each link out of alphabetical order is a crossing. */
const disorder = (chart: TFlowchart) => {
  const list = names(chart);
  const count = list.flatMap((a, i) => list.slice(i + 1).filter((b) => b < a)).length;
  return { count, length: 0 };
};

describe('tangleOf', () => {
  it('counts a crossing right at a measured point, once', () => {
    const across = [0, 5, 10].map((x) => ({ x, y: 5 }));
    const down = [0, 5, 10].map((y) => ({ x: 5, y }));
    expect(tangleOf([across, down], []).count).toBe(1);
  });

  const down = [
    { x: 0, y: 0 },
    { x: 10, y: 10 },
  ];
  const up = [
    { x: 0, y: 10 },
    { x: 10, y: 0 },
  ];

  it('counts crossings, not links side by side', () => {
    expect(tangleOf([down, up], []).count).toBe(1);
    expect(tangleOf([down, down.map(({ x, y }) => ({ x: x + 5, y }))], []).count).toBe(0);
  });

  it('counts a link over a shape as worse than a crossing', () => {
    const line = [
      { x: 0, y: 5 },
      { x: 10, y: 5 },
      { x: 20, y: 5 },
    ];
    expect(tangleOf([line], [{ left: 5, right: 15, top: 0, bottom: 10 }]).count).toBe(2);
  });
});

describe('tidyChart', () => {
  const chart = parse(
    'flowchart TD\n    c --> z\n    b --> z\n    a --> z\n    linkStyle 0 stroke:red\n'
  );

  it('reorders links, keeps all of them and their styles', async () => {
    const next = await tidyChart(chart, { measure: async (item) => disorder(item) });
    expect(names(next)).toEqual(['az', 'bz', 'cz']);
    expect(next.directives).toEqual(['linkStyle 2 stroke:red']);
    expect(next.nodes).toBe(chart.nodes);
  });

  it('starts from the order ELK draws the shapes in', async () => {
    const centers = new Map(['a', 'b', 'c', 'z'].map((id, x) => [id, { x, y: 0 }]));
    const measure = vi.fn(async (item: TFlowchart) => ({ ...disorder(item), centers }));
    const next = await tidyChart(chart, { measure });
    expect(names(next)).toEqual(['az', 'bz', 'cz']);
    expect(next.nodes.map(({ id }) => id)).toEqual(['a', 'b', 'c', 'z']);
    // The code as it is with both layouts, then the new order with both.
    expect(measure).toHaveBeenCalledTimes(4);
  });

  it('leaves a clean diagram alone after one drawing', async () => {
    const measure = vi.fn(async () => ({ count: 0, length: 9 }));
    expect(await tidyChart(chart, { measure })).toBe(chart);
    expect(measure).toHaveBeenCalledTimes(1);
  });

  it('keeps code that already draws better than any rewrite of it', async () => {
    const measure = async (item: TFlowchart) => ({ count: item == chart ? 1 : 2, length: 0 });
    expect(await tidyChart(chart, { measure })).toBe(chart);
  });

  it('refuses an order that is worse with ELK', async () => {
    const measure = async (item: TFlowchart, layout: string) =>
      layout == 'dagre' ? disorder(item) : { count: item == chart ? 0 : 1, length: 0 };
    expect(await tidyChart(chart, { measure })).toBe(chart);
  });

  it('keeps hidden links and their partners in place', async () => {
    const held = parse('flowchart TD\n    d ~~~ c\n    c --> d\n    b --> z\n    a --> z\n');
    const next = await tidyChart(held, { measure: async (item) => disorder(item) });
    expect(names(next)).toEqual(['dc', 'cd', 'az', 'bz']);
  });
});
