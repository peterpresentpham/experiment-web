import { describe, expect, it } from 'vitest';
import { fromDocument, shiftHeadings, toDocument } from 'src/services/mermaid/document';
import {
  indentBranch,
  moveBranch,
  placeAtTop,
  placeBranch,
  possibleParents,
  removePage,
  siblingIndex,
} from 'src/services/mermaid/page-outline';
import { TMermaidTab, TPageLevel } from 'src/types/mermaid.type';

const page = (id: string, level: TPageLevel = 0, docs?: string): TMermaidTab => ({
  id,
  name: id,
  code: 'flowchart TD',
  ...(level ? { level } : {}),
  ...(docs ? { docs } : {}),
});
const outline = (tabs: TMermaidTab[]) => tabs.map((tab) => `${tab.id}${tab.level ?? 0}`).join(' ');

describe('pages as an outline', () => {
  it('writes pages under another with deeper headings and reads them back', () => {
    const pages = [
      { name: 'Core', code: 'flowchart TD\n', docs: '### Notes\n\n- a' },
      { name: 'Booking', code: 'flowchart TD\n', level: 1 as const, docs: '#### Steps' },
      { name: 'Payment', code: 'flowchart TD\n', level: 2 as const },
      { name: 'LMS', code: 'flowchart TD\n' },
    ];
    const text = toDocument(pages);
    expect(text.match(/^#+ \S+$/gm)).toEqual([
      '## Core',
      '### Notes',
      '### Booking',
      '#### Steps',
      '#### Payment',
      '## LMS',
    ]);
    // A heading of the docs stays in the docs: only the heading right above a diagram is a page.
    expect(fromDocument(text, 'x')).toEqual(pages);
  });

  it('reads levels from any heading depth, never more than one under the page before', () => {
    const text = '# A\n```mermaid\na\n```\n### B\n```mermaid\nb\n```\n## C\n```mermaid\nc\n```\n';
    expect(fromDocument(text, 'x').map((item) => item.level ?? 0)).toEqual([0, 1, 1]);
  });

  it('shifts the headings of docs, not those in code blocks', () => {
    expect(shiftHeadings('### A\n```\n# code\n```\n###### B', 1)).toBe(
      '#### A\n```\n# code\n```\n###### B'
    );
    expect(shiftHeadings('# A', -1)).toBe('# A');
  });

  it('indents a page with the pages under it, within two levels', () => {
    const tabs = [page('a'), page('b'), page('c', 1, '### Step')];
    const indented = indentBranch(tabs, 'b', 1)!;
    expect(outline(indented)).toBe('a0 b1 c2');
    expect(indented[2].docs).toBe('#### Step');
    // Not under nothing, nor deeper than two levels, nor two levels under the page before.
    expect(indentBranch(tabs, 'a', 1)).toBeNull();
    expect(indentBranch(indented, 'b', 1)).toBeNull();
    expect(indentBranch(tabs, 'c', 1)).toBeNull();
    expect(outline(indentBranch(indented, 'b', -1)!)).toBe('a0 b0 c1');
    // Moved up, it leaves the pages after it where they were.
    const group = [page('a'), page('x', 1), page('y', 1), page('z', 1), page('b')];
    expect(outline(indentBranch(group, 'x', -1)!)).toBe('a0 y1 z1 x0 b0');
  });

  it('moves a page with the pages under it', () => {
    const tabs = [page('a'), page('a1', 1), page('a2', 1), page('b'), page('c')];
    expect(outline(moveBranch(tabs, 'a', 3))).toBe('b0 a0 a11 a21 c0');
    expect(outline(moveBranch(tabs, 'c', 0))).toBe('c0 a0 a11 a21 b0');
    // Not into its own branch.
    expect(moveBranch(tabs, 'a', 1)).toBe(tabs);
    // A page moved first loses the page it was under.
    expect(outline(moveBranch(tabs, 'a1', 0))).toBe('a10 a0 a21 b0 c0');
  });

  it('moves the pages under a removed page up a level', () => {
    const tabs = [page('a'), page('b'), page('b1', 1, '### X'), page('b2', 2)];
    const left = removePage(tabs, 'b');
    expect(outline(left)).toBe('a0 b10 b21');
    expect(left[1].docs).toBe('## X');
  });

  it('finds the page next to another under the same page', () => {
    const tabs = [page('a'), page('a1', 1), page('a11', 2), page('a2', 1), page('b')];
    expect(siblingIndex(tabs, 'a2', -1)).toBe(1);
    expect(siblingIndex(tabs, 'a1', 1)).toBe(3);
    expect(siblingIndex(tabs, 'a1', -1)).toBe(-1);
    expect(siblingIndex(tabs, 'a2', 1)).toBe(-1);
    expect(siblingIndex(tabs, 'a', 1)).toBe(4);
    expect(outline(moveBranch(tabs, 'a1', siblingIndex(tabs, 'a1', 1)))).toBe('a0 a21 a11 a112 b0');
  });

  it('places a page before, after or inside another, with the pages under it', () => {
    const tabs = [page('a'), page('a1', 1), page('b', 0, '## B'), page('b1', 1), page('c')];
    const inside = placeBranch(tabs, 'b', 'a', 'inside')!;
    expect(outline(inside)).toBe('a0 a11 b1 b12 c0');
    expect(inside[2].docs).toBe('### B');
    expect(outline(placeBranch(tabs, 'c', 'a1', 'before')!)).toBe('a0 c1 a11 b0 b11');
    expect(outline(placeBranch(tabs, 'a', 'b', 'after')!)).toBe('b0 b11 a0 a11 c0');
    expect(outline(placeBranch(tabs, 'c', 'b1', 'after')!)).toBe('a0 a11 b0 b11 c1');
    // Not into its own branch, nor three levels deep.
    expect(placeBranch(tabs, 'b', 'b1', 'inside')).toBeNull();
    expect(placeBranch(tabs, 'b', 'a1', 'inside')).toBeNull();
    expect(outline(placeAtTop(inside, 'b')!)).toBe('a0 a11 c0 b0 b11');
    // The page it is under, its own pages and pages too deep are left out.
    expect(possibleParents(inside, 'b').map((tab) => tab.id)).toEqual(
      ['a1', 'c'].filter((id) => id !== 'a1')
    );
  });
});
