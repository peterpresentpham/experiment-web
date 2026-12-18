import { canEditDocs, parseDocs, serializeDocs } from 'src/services/mermaid/docs-markdown';
import { fromDocument, toDocument } from 'src/services/mermaid/document';
import { syncStep } from 'src/services/mermaid/project-file';
import { describe, expect, it } from 'vitest';

const rewrite = (markdown: string) => serializeDocs(parseDocs(markdown));
const typed = (...lines: string[]) =>
  serializeDocs({
    type: 'doc',
    content: lines.map((text) => ({ type: 'paragraph', content: [{ type: 'text', text }] })),
  });

describe('docs in the document file', () => {
  const code = 'flowchart TD\n    a\n';

  it('keeps the docs of each page, whatever is in them', () => {
    const pages = [
      { name: 'IAM', code, docs: '## Ghi chú\n\nGroup1 có **Policy2**.\n\n```ts\n## không\n```' },
      { name: 'Trống', code },
      { name: 'Cuối', code, docs: '````md\n```mermaid\nflowchart TD\n```\n````' },
    ];
    expect(fromDocument(toDocument(pages), 'x')).toEqual(pages);
  });

  it('keeps text written above a diagram', () => {
    const text = `# Sổ tay\n\nmở đầu\n\n## A\n\ntrước\n\n\`\`\`mermaid\n${code}\`\`\`\n\nsau\n`;
    expect(fromDocument(text, 'x')).toEqual([
      { name: 'A', code, docs: '# Sổ tay\n\nmở đầu\n\ntrước\n\nsau' },
    ]);
  });

  it('closes a code block left open, so that it cannot swallow the next page', () => {
    const pages = [
      { name: 'A', code, docs: 'x\n\n```ts\nconst a = 1;' },
      { name: 'B', code },
    ];
    expect(fromDocument(toDocument(pages), 'x').map((page) => page.name)).toEqual(['A', 'B']);
  });

  it('reads a diagram whose fence is never closed', () => {
    expect(fromDocument('```mermaid\ngantt', 'x')).toEqual([{ name: 'x 1', code: 'gantt\n' }]);
  });
});

describe('project file changed elsewhere', () => {
  it('loads the file unless there are edits on both sides', () => {
    expect(syncStep('old', 'old', 'old')).toBe('none');
    expect(syncStep('old', 'old', 'edited here')).toBe('none');
    expect(syncStep('same', 'old', 'same')).toBe('none');
    expect(syncStep('newer', 'old', 'old')).toBe('load');
    expect(syncStep('newer', 'old', 'edited here')).toBe('conflict');
    expect(syncStep('newer', null, 'old')).toBe('conflict');
  });
});

describe('docs as Markdown', () => {
  it.each([
    'Đoạn **đậm**, *nghiêng*, ~~bỏ~~ và `a & <b>`.\n\nĐoạn hai.',
    '### Mục\n\n- một\n  - con\n- hai\n\n3. a\n4. b',
    '- [ ] việc\n- [x] xong',
    '> trích\n\n---\n\n```ts\nif (a < b && c) {}\n```',
    'xem [AWS](https://aws.amazon.com), <https://x.y/a_b?c=1&d=2>',
    'R&D, a < b, c > d, arn:aws:iam::123:user/\\*',
  ])('writes back what it reads: %s', (markdown) => {
    expect(canEditDocs(markdown)).toBe(true);
    expect(rewrite(markdown)).toBe(markdown);
  });

  it('writes tables without piling up empty lines', () => {
    const table = 'x\n\n| A   |\n| --- |\n| 1   |';
    expect(rewrite(table)).toBe(table);
  });

  it('accepts bare addresses and tables', () => {
    expect(rewrite('https://x.y/a_b')).toBe('<https://x.y/a_b>');
    expect(canEditDocs('https://x.y/a_b')).toBe(true);
    expect(canEditDocs('| A | B |\n| :-- | --: |\n| 1 | a \\| b |')).toBe(true);
  });

  it('keeps text that only looks like Markdown as text', () => {
    const lines = [
      '# a',
      '- b',
      '1. c',
      '---',
      '```mermaid',
      '> d',
      '&amp;',
      '<b>',
      '[x](https://y)',
    ];
    const content = parseDocs(typed(...lines)).content!;
    expect(
      content.map((block) => [block.type, block.content?.map((item) => item.text).join('')])
    ).toEqual(lines.map((line) => ['paragraph', line]));
  });

  it.each([
    '![ảnh](https://x.y/a.png)',
    '<details>\n\nx\n\n</details>',
    '<!-- ghi chú -->\n\nx',
    'chữ[^1]\n\n[^1]: chú thích',
    '> [!NOTE]\n> x',
    '---\ntitle: x\n---\n\n<b>x</b>',
  ])('leaves alone what the editor would lose: %s', (markdown) => {
    expect(canEditDocs(markdown)).toBe(false);
  });
});
