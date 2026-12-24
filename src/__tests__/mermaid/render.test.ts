import { isBlankFlowchart } from 'src/services/mermaid/render';
import { describe, expect, it } from 'vitest';

describe('isBlankFlowchart', () => {
  it('is a flowchart without shapes, so that Mermaid need not be loaded', () => {
    expect(isBlankFlowchart('flowchart TD\n')).toBe(true);
    expect(isBlankFlowchart('%% a note\nflowchart LR')).toBe(true);
  });

  it('is nothing that has something to draw or an error to show', () => {
    expect(isBlankFlowchart('flowchart TD\n  a[Start]')).toBe(false);
    expect(isBlankFlowchart('flowchart TD\n  subgraph one\n  end')).toBe(false);
    expect(isBlankFlowchart('sequenceDiagram')).toBe(false);
    expect(isBlankFlowchart('')).toBe(false);
  });
});
