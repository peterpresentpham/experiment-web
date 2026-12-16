/**
 * All pages live in one Markdown file: a heading and a `mermaid` fence each. It can be read as it
 * is, is drawn by GitHub, and opens again in the editor.
 */
export type TDocumentPage = { name: string; code: string };

/** The code as a `mermaid` block, ready to paste into Markdown. */
export function toFencedCode(code: string) {
  // The fence has to be longer than any run of backticks inside the code.
  const runs = code.match(/`{3,}/g) ?? [];
  const fence = '`'.repeat(Math.max(3, ...runs.map((run) => run.length + 1)));
  const body = code.endsWith('\n') ? code : `${code}\n`;
  return `${fence}mermaid\n${body}${fence}\n`;
}

export function toDocument(pages: TDocumentPage[]) {
  const blocks = pages.map(({ name, code }) => {
    const title = name.replace(/\s+/g, ' ');
    return `## ${title}\n\n${toFencedCode(code)}`;
  });
  return blocks.join('\n');
}

/**
 * Reads the diagrams of a Markdown file, named by the heading above each. A file without any fence
 * is taken as a single diagram, such as a `.mmd` file.
 */
export function fromDocument(text: string, fallbackName: string): TDocumentPage[] {
  const pages: TDocumentPage[] = [];
  let heading = '';
  let fence = '';
  let lines: string[] = [];
  let hasFence = false;

  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    if (fence) {
      if (line.trim() == fence) {
        const name = heading || `${fallbackName} ${pages.length + 1}`;
        pages.push({ name, code: `${lines.join('\n')}\n` });
        fence = '';
        heading = '';
        lines = [];
      } else lines.push(line);
      continue;
    }
    const opening = /^\s*(`{3,}|~{3,})\s*mermaid\s*$/.exec(line);
    if (opening) {
      fence = opening[1];
      hasFence = true;
    } else {
      const title = /^#{1,6}\s+(.+?)\s*$/.exec(line);
      if (title) heading = title[1];
    }
  }

  if (hasFence || !text.trim()) return pages;
  return [{ name: fallbackName, code: text }];
}
