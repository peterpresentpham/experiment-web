import { TPageLevel } from 'src/types/mermaid.type';

/**
 * All pages live in one Markdown file: a heading, a `mermaid` fence and the page's docs each. It
 * can be read as it is, is drawn by GitHub, and opens again in the editor. A page is titled `##`,
 * and the pages under it `###`, then `####`: an outline any Markdown viewer shows as such.
 */
export const MAX_PAGE_LEVEL = 2;

/** Markdown heading level of the title of a page at `level`. */
export const titleDepth = (level: TPageLevel = 0) => 2 + level;

export type TDocumentPage = {
  name: string;
  code: string;
  /** Depth under the pages before it: 0 for a page of its own, 1 for a page under it, then 2. */
  level?: TPageLevel;
  /** Markdown shown under the diagram; left out when there is none. */
  docs?: string;
};

/** The code as a `mermaid` block, ready to paste into Markdown. */
export function toFencedCode(code: string) {
  // The fence has to be longer than any run of backticks inside the code.
  const runs = code.match(/`{3,}/g) ?? [];
  const fence = '`'.repeat(Math.max(3, ...runs.map((run) => run.length + 1)));
  const body = code.endsWith('\n') ? code : `${code}\n`;
  return `${fence}mermaid\n${body}${fence}\n`;
}

type TFence = { mark: string; isMermaid: boolean };

function openingFence(line: string): TFence | null {
  const match = /^\s*(`{3,}|~{3,})\s*(.*?)\s*$/.exec(line);
  // Backticks after the fence make it inline code.
  if (!match || (match[1][0] == '`' && match[2].includes('`'))) return null;
  return { mark: match[1], isMermaid: match[2] == 'mermaid' };
}

function isClosing(line: string, { mark }: TFence) {
  const text = line.trim();
  return text.length >= mark.length && text == mark[0].repeat(text.length);
}

/** Docs ready to be followed by another page: a code block left open would swallow it. */
function closedDocs(docs: string) {
  let fence: TFence | null = null;
  for (const line of docs.split('\n')) {
    if (!fence) fence = openingFence(line);
    else if (isClosing(line, fence)) fence = null;
  }
  const text = trimBlankLines(docs);
  return fence ? `${text}\n${fence.mark}` : text;
}

const trimBlankLines = (text: string) => text.replace(/^(?:[ \t]*\n)+/, '').trimEnd();

export function toDocument(pages: TDocumentPage[]) {
  const blocks = pages.map(({ name, code, docs, level }) => {
    const title = name.replace(/\s+/g, ' ');
    const page = `${'#'.repeat(titleDepth(level))} ${title}\n\n${toFencedCode(code)}`;
    return docs?.trim() ? `${page}\n${closedDocs(docs)}\n` : page;
  });
  return blocks.join('\n');
}

/**
 * Reads the pages of a Markdown file. Each `mermaid` fence is a page, named by the nearest heading
 * above it. All other text is kept as docs: from that heading on it belongs to the page, before it
 * to the previous page (or to the first one, which has none before it). A file without any fence is
 * taken as a single diagram, such as a `.mmd` file.
 */
export function fromDocument(text: string, fallbackName: string): TDocumentPage[] {
  /** `docs` holds pieces of text, each without blank lines around it. */
  const pages: { name: string; code: string; docs: string[]; depth: number }[] = [];
  let fence: TFence | null = null;
  let code: string[] = [];
  let prose: string[] = [];
  /** Where in `prose` the last heading is. */
  let headingAt = -1;

  function openPage() {
    const heading = /^(#{1,6})\s+(.+?)\s*$/.exec(prose[headingAt] ?? '');
    const title = heading?.[2];
    const before = trimBlankLines((title ? prose.slice(0, headingAt) : prose).join('\n'));
    const after = title ? trimBlankLines(prose.slice(headingAt + 1).join('\n')) : '';
    const previous = pages.at(-1);
    previous?.docs.push(before);
    const name = title ?? `${fallbackName} ${pages.length + 1}`;
    const depth = heading?.[1].length ?? 0;
    pages.push({ name, code: '', docs: previous ? [after] : [before, after], depth });
    prose = [];
    headingAt = -1;
  }

  function closePage() {
    pages.at(-1)!.code = `${code.join('\n')}\n`;
    code = [];
  }

  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    if (fence) {
      const isEnd = isClosing(line, fence);
      if (!fence.isMermaid) prose.push(line);
      else if (isEnd) closePage();
      else code.push(line);
      if (isEnd) fence = null;
      continue;
    }
    fence = openingFence(line);
    if (fence?.isMermaid) openPage();
    else {
      if (!fence && /^#{1,6}\s+\S/.test(line)) headingAt = prose.length;
      prose.push(line);
    }
  }
  // A fence that is never closed runs to the end of the file.
  if (fence?.isMermaid) closePage();

  if (pages.length == 0) return text.trim() ? [{ name: fallbackName, code: text }] : [];
  pages.at(-1)!.docs.push(trimBlankLines(prose.join('\n')));
  const levels = levelsOf(pages.map((page) => page.depth));
  return pages.map(({ name, code, docs }, index) => {
    const kept = docs.filter(Boolean).join('\n\n');
    const page: TDocumentPage = kept ? { name, code, docs: kept } : { name, code };
    if (levels[index]) page.level = levels[index];
    return page;
  });
}

/**
 * Levels of pages from the depths of their titles: the shallowest title is a page of its own,
 * and no page goes more than one level under the page before it. Untitled pages are 0.
 */
function levelsOf(depths: number[]): TPageLevel[] {
  const titled = depths.filter(Boolean);
  const top = titled.length ? Math.min(...titled) : 0;
  return fitLevels(depths.map((depth) => (depth ? depth - top : 0)));
}

/** Levels that make an outline: the first page is 0, and each is at most one under the last. */
export function fitLevels(levels: number[]): TPageLevel[] {
  let previous = -1;
  return levels.map((level) => {
    const fitted = Math.max(0, Math.min(level, previous + 1, MAX_PAGE_LEVEL)) as TPageLevel;
    previous = fitted;
    return fitted;
  });
}

/** Moves the headings of some Markdown `by` levels, between 1 and 6. Code blocks are left alone. */
export function shiftHeadings(markdown: string, by: number) {
  if (!by) return markdown;
  let fence: TFence | null = null;
  return markdown
    .split('\n')
    .map((line) => {
      if (fence) {
        if (isClosing(line, fence)) fence = null;
        return line;
      }
      fence = openingFence(line);
      if (fence) return line;
      return line.replace(/^(#{1,6})(?=\s)/, (marks) =>
        '#'.repeat(Math.max(1, Math.min(6, marks.length + by)))
      );
    })
    .join('\n');
}
