// @vitest-environment jsdom
import { annotateDiagram, edgeDomIds, nodeIdOfElement } from 'src/services/mermaid/diagram-dom';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { highlightLine } from 'src/services/mermaid/highlight';
import { describe, expect, it } from 'vitest';

const parsed = parseFlowchart('flowchart TD\n    a-b --> n_1\n    a-b --> n_1\n    a-b --> n_1\n');
if (!parsed.ok) throw new Error('rejected');
const { chart } = parsed;

describe('rendered diagram', () => {
  // Numbering observed in Mermaid's own output: 0, 2, 3.
  it('predicts the ids of repeated links', () => {
    expect(edgeDomIds(chart)).toEqual(['L_a-b_n_1_0', 'L_a-b_n_1_2', 'L_a-b_n_1_3']);
  });

  it('reads node ids, also with dashes and underscores', () => {
    expect(nodeIdOfElement('mermaid-studio-1-flowchart-a-b-0')).toBe('a-b');
    expect(nodeIdOfElement('mermaid-studio-1-flowchart-n_1-12')).toBe('n_1');
  });

  it('tags nodes and links and widens the hit area of a link', () => {
    document.body.innerHTML = `<svg><path id="L_a-b_n_1_2" d="M0 0L1 1"></path>
      <g class="node" id="x-flowchart-a-b-0"></g></svg>`;
    const svg = document.querySelector('svg')!;
    annotateDiagram(svg, chart);
    expect(svg.querySelector('g')!.getAttribute('data-node')).toBe('a-b');
    expect(svg.querySelectorAll('[data-link="1"]')).toHaveLength(2);
    expect(svg.querySelector('[data-hit]')!.getAttribute('d')).toBe('M0 0L1 1');
  });
});

describe('highlightLine', () => {
  it('keeps every character and picks out keywords, links and labels', () => {
    const line = '    A[weekend] -->|"yes"| B %% end';
    const tokens = highlightLine(line);
    expect(tokens.map((token) => token.text).join('')).toBe(line);
    const kinds = tokens.filter((token) => token.kind !== 'plain').map((token) => token.kind);
    expect(kinds).toEqual(['punctuation', 'punctuation', 'link', 'label', 'comment']);
  });
});
