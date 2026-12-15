// @vitest-environment jsdom
import mermaid from 'mermaid';
import { describe, expect, it } from 'vitest';
import { mermaidEn } from 'src/i18n/messages/mermaid/en';
import { mermaidVi } from 'src/i18n/messages/mermaid/vi';
import { errorLine } from 'src/services/mermaid/error-line';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import { setColor } from 'src/services/mermaid/flowchart.style';
import { TFlowEdge, TFlowShape, TFlowTip } from 'src/types/mermaid.type';

// The canvas has its own parser and writer; the real Mermaid parser is the referee.
describe('Mermaid compatibility', () => {
  it.each([...Object.values(mermaidEn.templates.code), ...Object.values(mermaidVi.templates.code)])(
    'accepts every template',
    async (code) => {
      await expect(mermaid.parse(code)).resolves.toBeTruthy();
    }
  );

  it('reports error lines that map back to the code', async () => {
    const code =
      '---\ntitle: x\n---\n%% note\n\nflowchart TD\n    a --> b\n    %% more\n    c ]] e\n';
    const reason = await mermaid.parse(code).then(
      () => '',
      (error: Error) => error.message
    );
    expect(errorLine(code, reason)).toBe(9);
  });

  it('accepts every shape, link and label the canvas can write', async () => {
    const shapes: TFlowShape[] = Object.keys(mermaidEn.panel.shapes) as TFlowShape[];
    const tips: TFlowTip[] = ['none', 'arrow', 'circle', 'cross'];
    const edges: TFlowEdge[] = (['solid', 'dotted', 'thick'] as const).flatMap((line) =>
      tips.flatMap((head) =>
        [1, 2].map((length) => ({
          source: 'n0',
          target: 'n1',
          line,
          head,
          tail: 'none' as const,
          label: 'a | "b" [c] {d}; e',
          length,
        }))
      )
    );
    edges.push({ ...edges[0], line: 'invisible', head: 'none', label: '' });
    edges.push({ ...edges[0], tail: 'arrow' });

    const code = serializeFlowchart({
      keyword: 'flowchart',
      direction: 'LR',
      preamble: [],
      nodes: shapes.map((shape, index) => ({
        id: `n${index}`,
        shape,
        label: index ? `(x) "y"\n[z]; ${shape}` : '',
        subgraph: index > 11 ? 'sg1' : undefined,
      })),
      edges,
      subgraphs: [{ id: 'sg1', title: 'Group "one"' }],
      directives: [],
    });

    await expect(mermaid.parse(code)).resolves.toBeTruthy();
    const parsed = parseFlowchart(code);
    expect(parsed.ok && parsed.chart.edges).toEqual(edges);
  });

  it('accepts frames, links to them, colours and every tip', async () => {
    const chart = parseFlowchart(
      'flowchart LR\n    subgraph a ["A"]\n    direction TB\n    x\n    end\n    r --> a\n    x <--> r\n    x o--o r\n    x x-.-x r\n    x <==> r\n    x ~~~ r\n'
    );
    if (!chart.ok) throw new Error('rejected');
    const code = serializeFlowchart(setColor(setColor(chart.chart, 'a', 'red'), 'x', 'green'));
    await expect(mermaid.parse(code)).resolves.toBeTruthy();
    const again = parseFlowchart(code);
    expect(again.ok && again.chart.edges).toEqual(chart.chart.edges);
  });
});
