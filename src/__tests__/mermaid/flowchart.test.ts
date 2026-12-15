import { describe, expect, it } from 'vitest';
import { mermaidEn } from 'src/i18n/messages/mermaid/en';
import { mermaidVi } from 'src/i18n/messages/mermaid/vi';
import {
  addNode,
  connect,
  insertOnEdge,
  removeElements,
  updateNode,
} from 'src/services/mermaid/flowchart.edit';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import { decodeDiagram, encodeDiagram } from 'src/services/mermaid/share';
import { TFlowchart } from 'src/types/mermaid.type';

function parse(code: string): TFlowchart {
  const result = parseFlowchart(code);
  if (!result.ok) throw new Error(`rejected: ${JSON.stringify(result)}`);
  return result.chart;
}

const SHAPES = `flowchart LR
    a[Rect] --> b(Round) --> c([Stadium]) --> d[[Sub]] --> e[(Data)] --> f((Circle))
    f --> g>Flag] --> h{Choose} --> i{{Hex}} --> j[/Right/] --> k[\\Left\\]
    k --> l[/Trap\\] --> m[\\Alt/] --> n(((Double)))
`;

const LINKS = `graph TD
    A --> B --- C -.-> D -.- E ==> F === G --o H --x I
    I <--> J ----> K -..-> L ~~~ M o--o N
    N -- yes --> O -. maybe .-> P == sure ==> Q -->|"a | b"| R
`;

const RICH = `---
title: Deploy
---
%% a note
flowchart TD
    start(["Say #quot;hi#quot;<br/>twice"]); start --> a & b
    subgraph ci ["Continuous integration"]
        direction LR
        a[Lint]:::hot
        subgraph tests
            b[Test]
        end
    end
    classDef hot fill:#f00,stroke:#333;
    style start fill:#0f0
    linkStyle 1 stroke:red
`;

describe('parseFlowchart', () => {
  it('reads every node shape', () => {
    expect(parse(SHAPES).nodes.map((node) => node.shape)).toEqual([
      'rect',
      'round',
      'stadium',
      'subroutine',
      'cylinder',
      'circle',
      'asymmetric',
      'diamond',
      'hexagon',
      'leanRight',
      'leanLeft',
      'trapezoid',
      'trapezoidAlt',
      'doublecircle',
    ]);
  });

  it('reads link styles, tips, lengths and labels', () => {
    const { edges } = parse(LINKS);
    const short = edges.map(
      (edge) => `${edge.source}${edge.target}:${edge.line}:${edge.tail}:${edge.head}:${edge.length}`
    );
    expect(short).toContain('AB:solid:none:arrow:1');
    expect(short).toContain('CD:dotted:none:arrow:1');
    expect(short).toContain('FG:thick:none:none:1');
    expect(short).toContain('IJ:solid:arrow:arrow:1');
    expect(short).toContain('JK:solid:none:arrow:3');
    expect(short).toContain('KL:dotted:none:arrow:2');
    expect(short).toContain('MN:solid:circle:circle:1');
    expect(edges.filter((edge) => edge.label).map((edge) => edge.label)).toEqual([
      'yes',
      'maybe',
      'sure',
      'a | b',
    ]);
  });

  it('reads subgraphs, fan-out, quotes and preserved statements', () => {
    const chart = parse(RICH);
    expect(chart.nodes[0].label).toBe('Say "hi"\ntwice');
    expect(chart.edges).toHaveLength(2);
    expect(chart.subgraphs).toEqual([
      { id: 'ci', title: 'Continuous integration', parent: undefined, direction: 'LR' },
      { id: 'tests', title: 'tests', parent: 'ci' },
    ]);
    expect(chart.nodes.map((node) => node.subgraph)).toEqual([undefined, 'ci', 'tests']);
    expect(chart.directives).toHaveLength(3);
    expect(chart.preamble).toEqual(['---', 'title: Deploy', '---', '%% a note']);
  });

  it.each([SHAPES, LINKS, RICH, mermaidEn.templates.code.flowchart])(
    'keeps the diagram through a rewrite',
    (code) => {
      const chart = parse(code);
      expect(parse(serializeFlowchart(chart))).toEqual(chart);
    }
  );

  it('accepts the Vietnamese sample', () => {
    expect(parse(mermaidVi.templates.code.flowchart).nodes).toHaveLength(4);
  });

  it.each([
    'flowchart TD\n    A@{ shape: rect }',
    'flowchart TD\n    A e1@--> B',
    'flowchart TD\n    subgraph one\n    a\n    end\n    one((x)) --> b',
    'flowchart TD\n    subgraph one\n    a',
    'flowchart TD\n    A --> end',
    'flowchart TD\n    A[unclosed --> B',
  ])('refuses syntax it could not rewrite faithfully', (code) => {
    expect(parseFlowchart(code)).toMatchObject({ ok: false, reason: 'unsupported' });
  });

  it('tells other diagram types apart', () => {
    expect(parseFlowchart(mermaidEn.templates.code.sequence)).toMatchObject({
      reason: 'notFlowchart',
    });
  });
});

describe('canvas edits', () => {
  const code = `flowchart TD
    A --> B
    B --> C
    C --> A
    style B fill:red
    linkStyle 0,2 stroke:blue
`;

  it('removes a node with its links, styles and link style numbers', () => {
    const next = removeElements(parse(code), ['B'], []);
    expect(next.edges).toHaveLength(1);
    expect(next.directives).toEqual(['linkStyle 0 stroke:blue']);
  });

  it('writes a new link and label back to code', () => {
    const chart = updateNode(connect(parse(code), 'A', 'C'), 'A', { label: 'Start "now"' });
    const next = serializeFlowchart(chart);
    expect(next).toContain('A["Start #quot;now#quot;"]');
    expect(next).toContain('A --> C');
  });

  it('puts a node in the middle of a link without renumbering the others', () => {
    const { chart, id } = insertOnEdge(parse(code), 0, { shape: 'rect', label: 'Mid' });
    expect(chart.edges.map((edge) => `${edge.source}>${edge.target}`)).toEqual([
      `A>${id}`,
      'B>C',
      'C>A',
      `${id}>B`,
    ]);
  });

  it('adds a node to the subgraph of its neighbour', () => {
    const chart = parse('flowchart TD\n    subgraph one\n    a\n    end\n');
    expect(addNode(chart, { shape: 'rect', label: 'b', near: 'a' }).chart.nodes[1].subgraph).toBe(
      'one'
    );
  });
});

describe('share links', () => {
  it('round-trips a diagram and rejects a damaged link', async () => {
    const code = mermaidVi.templates.code.flowchart;
    expect(await decodeDiagram(await encodeDiagram(code))).toBe(code);
    expect(await decodeDiagram('not-a-diagram')).toBeNull();
  });
});
