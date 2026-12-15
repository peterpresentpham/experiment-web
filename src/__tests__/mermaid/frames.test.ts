import { dragIntent } from 'src/services/mermaid/drag';
import { removeFrame } from 'src/services/mermaid/flowchart.edit';
import { addFrame, canConnect, moveInto } from 'src/services/mermaid/flowchart.frames';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import { colorOf, setColor } from 'src/services/mermaid/flowchart.style';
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

  it('links on a node or a frame title', () => {
    expect(dragIntent(chart, user, { type: 'node', id: 'ec2' })).toEqual({
      kind: 'link',
      to: 'ec2',
    });
    expect(dragIntent(chart, user, { type: 'frame', id: 'account', onTitle: true })).toEqual({
      kind: 'link',
      to: 'account',
    });
  });

  it('moves into another frame and out of its own', () => {
    expect(dragIntent(chart, user, { type: 'frame', id: 'region', onTitle: false })).toEqual({
      kind: 'move',
      frame: 'region',
    });
    expect(dragIntent(chart, ec2, null)).toEqual({ kind: 'move', frame: undefined });
  });

  it('creates a linked node on the background it already sits on', () => {
    expect(dragIntent(chart, user, null)).toEqual({ kind: 'create' });
    expect(dragIntent(chart, ec2, { type: 'frame', id: 'region', onTitle: false })).toEqual({
      kind: 'create',
    });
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
