import type { JSONContent } from '@tiptap/core';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { Paragraph } from '@tiptap/extension-paragraph';
import { TableKit } from '@tiptap/extension-table';
import { MarkdownManager } from '@tiptap/markdown';
import { StarterKit } from '@tiptap/starter-kit';

/**
 * A paragraph that only looks like a heading, a list or a rule, such as one typed as "# 1", is
 * escaped. Left as it is, it would come back as that block.
 */
const escapeBlockStart = (line: string) =>
  line
    .replace(/^(\s*)(#{1,6}|[-+])(?=\s|$)/, '$1\\$2')
    .replace(/^(\s*)(-{2,}|=+)(?=\s*$)/, '$1\\$2')
    .replace(/^(\s*\d{1,9})([.)])(?=\s|$)/, '$1\\$2');

const SafeParagraph = Paragraph.extend({
  renderMarkdown(node, helpers, context) {
    const text = this.parent?.(node, helpers, context) ?? '';
    return text.split('\n').map(escapeBlockStart).join('\n');
  },
});

/** What docs can hold. Shared by the editor and the conversion, so that both know the same. */
export const DOCS_EXTENSIONS = [
  // Markdown has no underline.
  StarterKit.configure({ paragraph: false, underline: false, link: { openOnClick: false } }),
  SafeParagraph,
  TaskList,
  TaskItem.configure({ nested: true }),
  TableKit.configure({ table: { resizable: false } }),
];

const manager = new MarkdownManager({ extensions: DOCS_EXTENSIONS });

export const parseDocs = (markdown: string): JSONContent => manager.parse(markdown);

/** Fenced blocks, then escaped characters (kept apart, as `\\`` opens nothing), then inline code. */
const CODE = /^[ \t]*(`{3,}|~{3,})[\s\S]*?^[ \t]*\1|\\.|(`+)(?!`)[\s\S]*?[^`]\2(?!`)/gm;

/**
 * Tiptap writes every `&`, `<` and `>` as an entity. They only need it where Markdown would read
 * them as an entity, a tag or a quote; "R&D" and "a < b" stay readable.
 */
const withPlainText = (text: string) =>
  text
    .replace(/&lt;(?![a-z!?/])/gi, '<')
    .replace(/(?<!^[ \t]*)&gt;/gm, '>')
    .replace(/&amp;(?!#?\w+;)/g, '&')
    // Tiptap leaves an extra empty line above tables.
    .replace(/\n{3}(?=\|)/g, '\n\n');

/** A link showing its own address, or code, which is matched only to be passed over. */
const CODE_OR_LINK = new RegExp(
  `${CODE.source}|\\[((?:\\\\.|[^\\]\\\\])+)\\]\\((https?:[^\\s)]+)\\)`,
  'gm'
);

/** Such a link is written `<address>` rather than with the address twice. */
const withShortLinks = (markdown: string) =>
  markdown.replace(CODE_OR_LINK, (match: string, ...groups: (string | undefined)[]) => {
    const [, , label, address] = groups;
    return label?.replace(/\\(.)/g, '$1') == address && address ? `<${address}>` : match;
  });

export function serializeDocs(content: JSONContent) {
  const markdown = manager.serialize(content).trim();
  let result = '';
  let end = 0;
  for (const code of markdown.matchAll(CODE)) {
    result += withPlainText(markdown.slice(end, code.index)) + code[0];
    end = code.index + code[0].length;
  }
  return withShortLinks(result + withPlainText(markdown.slice(end)));
}

/** Markdown the editor has no block for: HTML, images, footnotes, alerts and formulas. */
const UNSUPPORTED = [
  /<(?!https?:|mailto:)[a-z!/][^>]*>/i,
  /!\[/,
  /\[\^[^\]]+\]/,
  /^\s*>\s*\[!\w+\]/m,
  /\$\$/,
];

const withoutCode = (markdown: string) => markdown.replace(CODE, '');

/** Letters and digits in order. List numbers are left out: they may be counted anew. */
const wordsOf = (markdown: string) =>
  markdown
    .replace(/^[\s>]*\d+[.)]\s/gm, '')
    .replace(/&(?:nbsp|amp|lt|gt|quot);/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '');

/** Whether the editor can open these docs and write them back without losing anything. */
export function canEditDocs(markdown: string) {
  if (UNSUPPORTED.some((pattern) => pattern.test(withoutCode(markdown)))) return false;
  try {
    return wordsOf(serializeDocs(parseDocs(markdown))) == wordsOf(markdown);
  } catch {
    return false;
  }
}
