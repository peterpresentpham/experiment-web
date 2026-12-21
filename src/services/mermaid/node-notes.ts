import { richTextOf } from './label-format';

/**
 * Notes about the shapes of a diagram live in the page's docs, as plain Markdown that reads well
 * anywhere: a list item that starts with the shape's name in bold, such as
 * `- **IAM user1**: can use Resource1`. Other paragraphs that name the shape are mentions.
 */

/** A paragraph, list item or heading of the docs, by its lines. */
type TBlock = { start: number; end: number; text: string };

export type TNodeNotes = {
  /** The shape's own note, without its name. */
  note: string;
  /** Other shapes the same note is written for. */
  sharedWith: string[];
  /** Other text of the docs that names the shape, without Markdown marks. */
  mentions: string[];
};

const LIST_ITEM = /^(\s*)(?:[-*+]|\d{1,9}[.)])\s+/;
const HEADING = /^#{1,6}\s/;
const FENCE = /^\s*(`{3,}|~{3,})/;

/**
 * The name the docs call a shape by: the first line of its label, before an explanation in
 * brackets or after a dash ("Policy8 - trust policy (...)" is "Policy8").
 */
export function nodeName(label: string) {
  const firstLine = (richTextOf(label)[0] ?? [])
    .map((run) => run.text)
    .join('')
    .trim();
  const short = firstLine.split(/\s+(?:\(|[-–—]\s|:\s)/)[0].trim();
  return short.length >= 2 ? short : firstLine;
}

function blocksOf(lines: string[]): TBlock[] {
  const blocks: TBlock[] = [];
  let fence: string | null = null;
  let block: TBlock | null = null;
  const close = () => {
    if (block) blocks.push(block);
    block = null;
  };
  lines.forEach((line, index) => {
    const opening = FENCE.exec(line)?.[1];
    if (fence) {
      if (opening && opening[0] == fence[0] && opening.length >= fence.length) fence = null;
      return;
    }
    if (opening) {
      close();
      fence = opening;
      return;
    }
    if (!line.trim()) return close();
    // Each list item and heading is a block of its own; other lines carry on the block.
    if (LIST_ITEM.test(line) || HEADING.test(line) || !block) {
      close();
      block = { start: index, end: index, text: line };
    } else {
      block.end = index;
      block.text += `\n${line}`;
    }
  });
  close();
  return blocks;
}

/** Text as it reads, without the marks of Markdown. */
export function plainText(markdown: string) {
  return markdown
    .replace(LIST_ITEM, '')
    .replace(/^#{1,6}\s+/, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|\*|_|`|~~)/g, '')
    .replace(/\s*\n\s*/g, ' ')
    .trim();
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The name as a whole word: "Policy1" is not in "Policy10" nor in "Policy1.2". */
const wordOf = (name: string) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escape(name)}(?![\\p{L}\\p{N}]|\\.\\p{N})`, 'iu');

/**
 * A shape a note is written for. A shape used on several pages has an id of its own (see
 * `shared-nodes`): its note is found by that id on any page. Other shapes are found by name, in
 * the docs of their own page only.
 */
export type TNodeRef = { name: string; id?: string };

export type TNoteItem = {
  /** The shapes the note is written for, in order. */
  entries: TNodeRef[];
  note: string;
  /** Its lines in the docs. */
  start: number;
  end: number;
};

// `**Name**`, or `**Name** (`id`)` for a shared shape.
const ENTRY = /\*\*([^*\n]+)\*\*(?:\s*\(`([^`\n]+)`\))?/g;
const ENTRY_SOURCE = '\\*\\*[^*\\n]+\\*\\*(?:\\s*\\(`[^`\\n]+`\\))?';
/** A note item: shapes, then the note, such as `- **A** (`a_id`), **B**: text`. */
const NOTE_ITEM = new RegExp(
  `^\\s*[-*+]\\s+(${ENTRY_SOURCE}(?:\\s*,\\s*${ENTRY_SOURCE})*)\\s*(?:[:：]\\s*|$)`
);

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

const isFor = (entry: TNodeRef, ref: TNodeRef) =>
  ref.id ? entry.id === ref.id : !entry.id && same(entry.name, ref.name);

/** Every note item of the docs. */
export function noteItemsOf(docs: string): TNoteItem[] {
  return blocksOf(docs.split('\n')).flatMap((block) => {
    const match = NOTE_ITEM.exec(block.text);
    if (!match) return [];
    const entries = [...match[1].matchAll(ENTRY)].map(([, name, id]) =>
      id ? { name: name.trim(), id: id.trim() } : { name: name.trim() }
    );
    const note = block.text
      .slice(match[0].length)
      .replace(/\s*\n\s*/g, ' ')
      .trim();
    return [{ entries, note, start: block.start, end: block.end }];
  });
}

/** The note item written for a shape, shared or not. */
export const itemOf = (docs: string, ref: TNodeRef) =>
  noteItemsOf(docs).find((item) => item.entries.some((entry) => isFor(entry, ref)));

const lineOf = (entries: TNodeRef[], note: string) =>
  `- ${entries
    .map((entry) => `**${entry.name}**${entry.id ? ` (\`${entry.id}\`)` : ''}`)
    .join(', ')}: ${note}`;

const tidy = (note: string) => note.replace(/\s*\n\s*/g, ' ').trim();

function replaceItem(docs: string, item: TNoteItem, lines: string[]) {
  const all = docs.split('\n');
  all.splice(item.start, item.end - item.start + 1, ...lines);
  return all.join('\n');
}

/** The note of a shape, the other shapes sharing it, and the other text that names it. */
export function findNodeNotes(docs: string, ref: TNodeRef): TNodeNotes {
  if (!ref.name.trim() && !ref.id) return { note: '', sharedWith: [], mentions: [] };
  const own = itemOf(docs, ref);
  const word = ref.name.trim() ? wordOf(ref.name) : null;
  const mentions = blocksOf(docs.split('\n'))
    .filter((block) => block.start !== own?.start && word?.test(plainText(block.text)))
    .map((block) => plainText(block.text));
  return {
    note: own?.note ?? '',
    sharedWith: own?.entries.filter((entry) => !isFor(entry, ref)).map((entry) => entry.name) ?? [],
    mentions,
  };
}

/**
 * Writes the shape's note into the docs: in place of the one there is, shared or not, or as a
 * new item at the end of the notes section (a heading named `heading` or `otherHeadings`), made
 * when missing. The shape's name is written as it now reads. An empty note takes the shape out
 * of its item, and the item away when no other shape shares it.
 */
export function setNodeNote(
  docs: string,
  ref: TNodeRef,
  note: string,
  heading: string,
  otherHeadings: string[] = [],
  /** Level of the heading of a new notes section: one under the page's title. */
  depth = 3
) {
  const text = tidy(note);
  const existing = itemOf(docs, ref);
  if (existing) {
    if (!text) return unshareNote(docs, ref);
    const entries = existing.entries.map((entry) => (isFor(entry, ref) ? ref : entry));
    return replaceItem(docs, existing, [lineOf(entries, text)]);
  }
  if (!text) return docs;
  return appendNote(docs, lineOf([ref], text), heading, otherHeadings, depth);
}

/** Takes a shape out of the note it shares. Alone in it, the note goes. */
export function unshareNote(docs: string, ref: TNodeRef) {
  const item = itemOf(docs, ref);
  if (!item) return docs;
  const entries = item.entries.filter((entry) => !isFor(entry, ref));
  return replaceItem(docs, item, entries.length ? [lineOf(entries, item.note)] : []);
}

/** Gives a shape the note of `owner`, in the docs holding that note. */
export function shareNote(docs: string, owner: TNodeRef, ref: TNodeRef) {
  const item = itemOf(docs, owner);
  if (!item || item.entries.some((entry) => isFor(entry, ref))) return docs;
  return replaceItem(docs, item, [lineOf([...item.entries, ref], item.note)]);
}

/** A shape now shared by `id`: its note, found by name until then, gets the id. */
export function giveNoteId(docs: string, name: string, id: string) {
  const ref = { name };
  const item = itemOf(docs, ref);
  if (!item) return docs;
  const entries = item.entries.map((entry) => (isFor(entry, ref) ? { name, id } : entry));
  return replaceItem(docs, item, [lineOf(entries, item.note)]);
}

function appendNote(
  docs: string,
  item: string,
  heading: string,
  otherHeadings: string[],
  depth: number
) {
  const lines = docs.split('\n');
  const titles = [heading, ...otherHeadings].map((title) => title.toLowerCase());
  const at = lines.findIndex((line) =>
    titles.includes(
      line
        .replace(/^#{1,6}\s+/, '')
        .trim()
        .toLowerCase()
    )
  );
  if (at < 0) {
    const body = docs.trimEnd();
    return `${body ? `${body}\n\n` : ''}${'#'.repeat(depth)} ${heading}\n\n${item}\n`;
  }
  // After the section's last line with text, before the next heading.
  let end = at;
  for (let index = at + 1; index < lines.length && !HEADING.test(lines[index]); index++) {
    if (lines[index].trim()) end = index;
  }
  const isList = end > at && LIST_ITEM.test(lines[end]);
  lines.splice(end + 1, 0, ...(isList ? [item] : ['', item]));
  return lines.join('\n');
}
