import { describe, expect, it, vi } from 'vitest';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { driftAround, orderByLinks, TDrawing, untangle } from 'src/services/mermaid/untangle';
import { TFlowchart } from 'src/types/mermaid.type';

function parse(code: string) {
  const result = parseFlowchart(code);
  if (!result.ok) throw new Error('rejected');
  return result.chart;
}

const chart = parse(`flowchart TD
    a1 --> b1
    a2 --> b2
`);
const idsOf = ({ nodes }: TFlowchart) => nodes.map(({ id }) => id);
const ROWS = { a1: 0, a2: 1, b2: 0, b1: 1 };
const centers = new Map(Object.entries(ROWS).map(([id, x]) => [id, { x, y: 0 }]));
const drawing = (count: number, failed: string[] = []): TDrawing => ({
  svg: `${count}`,
  failed,
  count,
  centers,
});

describe('untangling a drawing', () => {
  it('puts shapes in the order of the shapes linked to them', () => {
    const below = idsOf(orderByLinks(chart, centers, 'source')).filter((id) => id[0] == 'b');
    expect(below).toEqual(['b1', 'b2']);
    const above = idsOf(orderByLinks(chart, centers, 'target')).filter((id) => id[0] == 'a');
    expect(above).toEqual(['a2', 'a1']);
  });

  it('orders frames by what is in them, and goes down a chart drawn sideways', () => {
    const framed = parse(`flowchart LR
    subgraph s1
        x1
    end
    subgraph s2
        x2
    end
    p --> x1
    q --> x2
`);
    const at = new Map([
      ['p', { x: 0, y: 9 }],
      ['q', { x: 0, y: 1 }],
    ]);
    expect(orderByLinks(framed, at, 'source').subgraphs.map(({ id }) => id)).toEqual(['s2', 's1']);
  });

  it('keeps a row in order but lets the shapes of a block change places', () => {
    const shared = parse(`flowchart TD
    a --> z
    b --> y
    c --> x
`);
    const at = new Map(
      Object.entries({ x: 0, y: 1, z: 2, a: 0, b: 1, c: 2 }).map(([id, x]) => [id, { x, y: 0 }])
    );
    const above = (rows: string[][][]) =>
      idsOf(orderByLinks(shared, at, 'target', rows))
        .filter((id) => 'abc'.includes(id))
        .join('');
    expect(above([])).toBe('cba');
    expect(above([[['a', 'b'], ['c']]])).toBe('cba');
    expect(above([[['a'], ['c'], ['b']]])).toBe('bca');
  });

  it('lets the other shapes drift to the row they hang on, also from afar', () => {
    const far = parse(`flowchart TD
    u1 --> m
    u2 --> r
    r --> s
    p --> r
`);
    const at = new Map(
      Object.entries({ u1: 0, u2: 10, m: 9, r: 1, s: 1, p: 0 }).map(([id, x]) => [id, { x, y: 0 }])
    );
    const places = driftAround(far, at, [[['u1'], ['u2']]]);
    expect(places.get('m')!.x).toBeLessThan(1);
    for (const id of ['r', 's', 'p']) expect(places.get(id)!.x).toBeGreaterThan(8);
  });

  it('moves `linkStyle` along with its link', () => {
    const styled = parse(`flowchart TD
    a1 --> b1
    a2 --> b2
    linkStyle 0 stroke:red
`);
    const ordered = orderByLinks(styled, centers, 'target');
    const index = ordered.edges.findIndex((edge) => edge.source == 'a1');
    expect(ordered.directives).toContain(`linkStyle ${index} stroke:red`);
  });

  it('draws once when nothing crosses', async () => {
    const draw = vi.fn(async () => drawing(0));
    await untangle(chart, draw);
    expect(draw).toHaveBeenCalledTimes(1);
    expect(draw).toHaveBeenCalledWith(chart, false);
  });

  it('keeps the drawing with the fewest crossings, the first one among equals', async () => {
    const counts = [2, 3, 1];
    const draw = vi.fn(async () => drawing(counts.shift() ?? 1));
    expect((await untangle(chart, draw)).count).toBe(1);
    const same = vi.fn(async (_: TFlowchart, keepsOrder: boolean) => ({
      ...drawing(2),
      svg: keepsOrder ? 'other' : 'first',
    }));
    expect((await untangle(chart, same)).svg).toBe('first');
  });

  it('tries the order of the code for a group torn apart, and goes no further without it', async () => {
    const draw = vi.fn(async () => drawing(2, ['g']));
    await untangle(chart, draw);
    expect(draw.mock.calls).toEqual([
      [chart, false],
      [chart, true],
    ]);
  });
});
