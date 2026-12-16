import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import { labelOf, plainLabel, richTextOf, stepSize, TRun } from 'src/services/mermaid/label-format';
import { describe, expect, it } from 'vitest';

const plain = (text: string): TRun => ({ text, bold: false, italic: false });
const bold = (text: string): TRun => ({ text, bold: true, italic: false });
const italic = (text: string): TRun => ({ text, bold: false, italic: true });

describe('styled text in a label', () => {
  it('reads a markdown string into runs', () => {
    expect(richTextOf('`**IAM** user1\n*Developer* team\n***both***`')).toEqual([
      [bold('IAM'), plain(' user1')],
      [italic('Developer'), plain(' team')],
      [{ text: 'both', bold: true, italic: true }],
    ]);
  });

  it('reads any other label as plain text, stars and all', () => {
    expect(richTextOf('a*b*c\nd')).toEqual([[plain('a*b*c')], [plain('d')]]);
  });

  it('writes runs as a markdown string, spaces outside the stars', () => {
    expect(labelOf([[bold('IAM '), plain('user1')], [italic(' Developer')]])).toBe(
      '`**IAM** user1\n *Developer*`'
    );
  });

  it('joins equally styled runs and drops the empty line a field ends with', () => {
    expect(labelOf([[bold('IA'), bold('M')], []])).toBe('`**IAM**`');
  });

  it('stays plain text when nothing is styled', () => {
    expect(labelOf([[plain('IAM user1')], [plain('Developer')]])).toBe('IAM user1\nDeveloper');
    expect(labelOf([[plain('a'), bold('  ')]])).toBe('a  ');
  });

  it('round-trips', () => {
    const label = '`**IAM** user1\n*Developer*`';
    expect(labelOf(richTextOf(label))).toBe(label);
    expect(plainLabel(label)).toBe('IAM user1\nDeveloper');
  });

  it('survives the trip through the code', () => {
    const parsed = parseFlowchart('flowchart TD\n    u1["IAM user1"]\n');
    if (!parsed.ok) throw new Error('rejected');
    const label = '`**IAM** user1\n*Developer*`';
    const code = serializeFlowchart({
      ...parsed.chart,
      nodes: [{ ...parsed.chart.nodes[0], label }],
    });
    expect(code).toContain('u1["`**IAM** user1<br/>*Developer*`"]');
    const back = parseFlowchart(code);
    expect(back.ok && back.chart.nodes[0].label).toBe(label);
  });
  it('reads and writes font sizes around the stars', () => {
    const label = "`**IAM** user1\n<span style='font-size:12px'>*Developer* team</span>`";
    expect(richTextOf(label)).toEqual([
      [bold('IAM'), plain(' user1')],
      [
        { ...italic('Developer'), size: 12 },
        { ...plain(' team'), size: 12 },
      ],
    ]);
    expect(labelOf(richTextOf(label))).toBe(label);
    expect(plainLabel(label)).toBe('IAM user1\nDeveloper team');
  });

  it('styles a label by its size alone, and drops the normal size', () => {
    expect(labelOf([[{ ...plain('Big'), size: 20 }]])).toBe(
      "`<span style='font-size:20px'>Big</span>`"
    );
    expect(labelOf([[{ ...plain('Normal'), size: 16 }]])).toBe('Normal');
  });

  it('steps through the sizes and stops at the ends', () => {
    expect(stepSize(16, 1)).toBe(18);
    expect(stepSize(16, -1)).toBe(14);
    expect(stepSize(10, -1)).toBe(10);
    expect(stepSize(13, 1)).toBe(14);
  });
});
