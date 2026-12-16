import { dragIntent } from 'src/services/mermaid/drag';
import { removeFrame } from 'src/services/mermaid/flowchart.edit';
import { addFrame, canConnect, moveInto } from 'src/services/mermaid/flowchart.frames';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import {
  borderOf,
  colorOf,
  isTransparent,
  setBorder,
  setColor,
  setTransparent,
} from 'src/services/mermaid/flowchart.style';
import { describe, expect, it } from 'vitest';

function parse(code: string) {
  const result = parseFlowchart(code);
  if (!result.ok) throw new Error(`rejected: ${JSON.stringify(result)}`);
  return result.chart;
}

const CODE = `flowchart TD
    role --> region
    subgraph account
        subgraph region
            ec2
        end
        role
    end
    user
`;

describe('frames', () => {
  const chart = parse(CODE);

  it('reads a link to a frame as a link, not as a node', () => {
    expect(chart.nodes.map((node) => node.id).sort()).toEqual(['ec2', 'role', 'user']);
    expect(chart.edges[0]).toMatchObject({ source: 'role', target: 'region' });
    expect(parse(serializeFlowchart(chart))).toMatchObject({ edges: chart.edges });
  });

  it('refuses links and moves Mermaid cannot draw', () => {
    expect(canConnect(chart, 'ec2', 'account')).toBe(false);
    expect(canConnect(chart, 'user', 'account')).toBe(true);
    expect(moveInto(chart, 'account', 'region')).toBeNull();
    // `role` links to `region`, so it cannot go inside it.
    expect(moveInto(chart, 'role', 'region')).toBeNull();
    expect(moveInto(chart, 'user', 'region')?.nodes.find((n) => n.id === 'user')?.subgraph).toBe(
      'region'
    );
  });

  it('removes a frame but keeps what it held', () => {
    const next = removeFrame(chart, 'region');
    expect(next.edges).toHaveLength(0);
    expect(next.nodes.find((node) => node.id === 'ec2')?.subgraph).toBe('account');
    expect(next.subgraphs.map((frame) => frame.id)).toEqual(['account']);
  });

  it('gives a new frame an unused id', () => {
    expect(addFrame(parse('flowchart TD\n    g1\n'), { title: 'x' }).id).toBe('g2');
  });
});

describe('dragIntent', () => {
  const chart = parse(CODE);
  const user = { type: 'node', id: 'user' } as const;
  const ec2 = { type: 'node', id: 'ec2' } as const;

  it('links from the handle, whatever it is dropped on', () => {
    const port = { ...user, isPort: true };
    expect(dragIntent(chart, port, { type: 'node', id: 'ec2' })).toEqual({
      kind: 'link',
      to: 'ec2',
    });
    expect(dragIntent(chart, port, { type: 'frame', id: 'account', onTitle: false })).toEqual({
      kind: 'link',
      to: 'account',
    });
    expect(dragIntent(chart, port, null)).toEqual({ kind: 'create' });
  });

  it('moves into a frame when dropped on its title or on a shape it holds', () => {
    expect(dragIntent(chart, user, { type: 'node', id: 'ec2' })).toEqual({
      kind: 'move',
      frame: 'region',
    });
    expect(dragIntent(chart, user, { type: 'frame', id: 'account', onTitle: true })).toEqual({
      kind: 'move',
      frame: 'account',
    });
  });

  it('reorders when dropped on a sibling, unless a link already orders the two', () => {
    const flat = parse('flowchart TD\n    a\n    b\n    c --> d\n');
    expect(
      dragIntent(flat, { type: 'node', id: 'a' }, { type: 'node', id: 'b', after: true })
    ).toEqual({
      kind: 'reorder',
      sibling: 'b',
      after: true,
    });
    expect(dragIntent(flat, { type: 'node', id: 'c' }, { type: 'node', id: 'd' })).toEqual({
      kind: 'linked',
    });
  });

  it('moves into another frame and out of its own', () => {
    expect(dragIntent(chart, user, { type: 'frame', id: 'region', onTitle: false })).toEqual({
      kind: 'move',
      frame: 'region',
    });
    expect(dragIntent(chart, ec2, null)).toEqual({ kind: 'move', frame: undefined });
  });

  it('does nothing when a shape is dropped back where it already sits', () => {
    expect(dragIntent(chart, user, null)).toBeNull();
    expect(dragIntent(chart, ec2, { type: 'frame', id: 'region', onTitle: false })).toBeNull();
  });

  it('says so when it cannot be done', () => {
    const account = { type: 'frame', id: 'account' } as const;
    expect(dragIntent(chart, account, { type: 'node', id: 'ec2' })).toEqual({ kind: 'blocked' });
    expect(dragIntent(chart, account, null)).toBeNull();
  });
});

describe('colours', () => {
  const chart = parse('flowchart TD\n    a --> b\n    style a,b fill:#fff,stroke-width:4px\n');

  it('recolours one of the targets of a shared style', () => {
    const next = setColor(chart, 'a', 'blue');
    expect(colorOf(next, 'a')).toBe('blue');
    expect(next.directives).toEqual([
      'style b fill:#fff,stroke-width:4px',
      'style a fill:#dbeafe,stroke:#2563eb,color:#111827,stroke-width:4px',
    ]);
    expect(setColor(next, 'a', null).directives[1]).toBe('style a stroke-width:4px');
  });
});

describe('borders', () => {
  const chart = parse('flowchart TD\n    a --> b\n');

  it('sets and clears a dashed border', () => {
    const dashed = setBorder(chart, 'a', 'dashed');
    expect(dashed.directives).toEqual(['style a stroke-dasharray:6 4']);
    expect(borderOf(dashed, 'a')).toBe('dashed');
    expect(setBorder(dashed, 'a', 'solid').directives).toEqual([]);
  });

  it('is independent of the colour', () => {
    const both = setColor(setBorder(chart, 'a', 'dotted'), 'a', 'blue');
    expect(borderOf(both, 'a')).toBe('dotted');
    expect(colorOf(setBorder(both, 'a', 'solid'), 'a')).toBe('blue');
    expect(borderOf(setColor(both, 'a', null), 'a')).toBe('dotted');
  });
});

describe('transparency', () => {
  const chart = setColor(parse('flowchart TD\n    a --> b\n'), 'a', 'blue');

  it('drops the fill, keeps the border colour and brings both back', () => {
    const clear = setTransparent(chart, 'a', true);
    expect(clear.directives).toEqual(['style a fill:transparent,stroke:#2563eb']);
    expect(colorOf(clear, 'a')).toBe('blue');
    expect(setTransparent(clear, 'a', false).directives).toEqual(chart.directives);
  });

  it('stays on when another colour is picked', () => {
    const green = setColor(setTransparent(chart, 'a', true), 'a', 'green');
    expect(isTransparent(green, 'a')).toBe(true);
    expect(colorOf(green, 'a')).toBe('green');
  });
});
