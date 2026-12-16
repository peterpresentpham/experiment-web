// Styled text in a label, written as a Mermaid markdown string: the label goes between backticks,
// `*text*` is italic, `**text**` bold and `***text***` both, and
// `<span style='font-size:11px'>text</span>` sets the size. Mermaid draws all of that with HTML
// labels, which this editor and GitHub use. The editor works on runs of equally styled text
// instead, so nobody has to type the marks.

export type TRun = {
  text: string;
  bold: boolean;
  italic: boolean;
  /** Font size in pixels; missing for the diagram's own size. */
  size?: number;
};
/** A label: lines of runs. */
export type TRichText = TRun[][];

/** The size Mermaid gives a label without a size of its own. */
export const NORMAL_SIZE = 16;
/** The sizes the editor steps through. */
export const FONT_SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32];

const MARKDOWN = /^`([\s\S]*)`$/;
const STYLED = /(\*{1,3})(\S(?:[^*]*?\S)?)\1(?!\*)/g;
const SIZED = /<span style=['"]font-size:\s*(\d+(?:\.\d+)?)px;?['"]>([\s\S]*?)<\/span>/g;

export const isMarkdown = (label: string) => MARKDOWN.test(label);

const plainRun = (text: string): TRun => ({ text, bold: false, italic: false });

function parseStars(text: string, size?: number): TRun[] {
  const runs: TRun[] = [];
  const add = (run: TRun) => runs.push(size ? { ...run, size } : run);
  let at = 0;
  for (const match of text.matchAll(STYLED)) {
    if (match.index > at) add(plainRun(text.slice(at, match.index)));
    const stars = match[1].length;
    add({ text: match[2], bold: stars >= 2, italic: stars % 2 == 1 });
    at = match.index + match[0].length;
  }
  if (at < text.length) add(plainRun(text.slice(at)));
  return runs;
}

function parseLine(line: string): TRun[] {
  const runs: TRun[] = [];
  let at = 0;
  for (const match of line.matchAll(SIZED)) {
    runs.push(...parseStars(line.slice(at, match.index)));
    runs.push(...parseStars(match[2], Number(match[1])));
    at = match.index + match[0].length;
  }
  runs.push(...parseStars(line.slice(at)));
  return runs.length ? runs : [plainRun('')];
}

/** The runs of a label. A label that is not a markdown string is plain text. */
export function richTextOf(label: string): TRichText {
  const markdown = MARKDOWN.exec(label);
  if (!markdown) return label.split('\n').map((text) => [plainRun(text)]);
  return markdown[1].split('\n').map(parseLine);
}

const sizeOf = (run: TRun) => (run.size && run.size != NORMAL_SIZE ? run.size : undefined);
const sameStyle = (a: TRun, b: TRun) =>
  a.bold == b.bold && a.italic == b.italic && sizeOf(a) == sizeOf(b);

function writeStars({ text, bold, italic }: TRun) {
  if (!bold && !italic) return text;
  // Markdown takes no space just inside the stars, so spaces stay outside.
  const [, before, core, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text)!;
  if (!core) return text;
  const stars = '*'.repeat((bold ? 2 : 0) + (italic ? 1 : 0));
  return `${before}${stars}${core}${stars}${after}`;
}

function writeLine(runs: TRun[]) {
  const merged: TRun[] = [];
  for (const run of runs) {
    const last = merged[merged.length - 1];
    if (last && sameStyle(last, run)) last.text += run.text;
    else if (run.text) merged.push({ ...run });
  }
  let line = '';
  for (let index = 0; index < merged.length;) {
    const size = sizeOf(merged[index]);
    let end = index;
    let text = '';
    while (end < merged.length && sizeOf(merged[end]) == size) text += writeStars(merged[end++]);
    line += size ? `<span style='font-size:${size}px'>${text}</span>` : text;
    index = end;
  }
  return line;
}

const isStyled = (run: TRun) => !!run.text.trim() && (run.bold || run.italic || !!sizeOf(run));

/** The label for runs: a markdown string when anything is styled, plain text otherwise. */
export function labelOf(lines: TRichText) {
  const kept = [...lines];
  // A field ends with an empty line after a trailing line break: it is not part of the text.
  while (kept.length > 1 && kept[kept.length - 1].every((run) => !run.text.trim())) kept.pop();
  if (!kept.some((runs) => runs.some(isStyled))) {
    return kept.map((runs) => runs.map((run) => run.text).join('')).join('\n');
  }
  return `\`${kept.map(writeLine).join('\n')}\``;
}

/** The next size up or down from `size`. */
export function stepSize(size: number, direction: 1 | -1) {
  const next =
    direction > 0 ? FONT_SIZES.find((s) => s > size) : FONT_SIZES.findLast((s) => s < size);
  return next ?? size;
}

/** The label as words only, for places that show it without formatting. */
export const plainLabel = (label: string) =>
  richTextOf(label)
    .map((runs) => runs.map((run) => run.text).join(''))
    .join('\n');
