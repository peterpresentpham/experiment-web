import type { JSONContent } from '@tiptap/core';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  ImageRun,
  LevelFormat,
  Packer,
  Paragraph,
  ParagraphChild,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import { TPageLevel } from 'src/types/mermaid.type';
import { parseDocs } from './docs-markdown';

/** A diagram as a picture, sized in CSS pixels. */
export type TDocxImage = { data: Uint8Array; width: number; height: number };

export type TDocxPage = {
  name: string;
  /** Left out when the diagram could not be drawn; its code is written instead. */
  image?: TDocxImage;
  code: string;
  docs?: string;
  /** Pages under another are titled one heading level lower. */
  level?: TPageLevel;
};

const TITLES = [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3];

/** The writing area of an A4 page with Word's default margins, in pixels at 96 to the inch. */
const MAX_WIDTH = 600;
const MAX_HEIGHT = 860;
const CODE_FONT = 'Consolas';
const CODE_FILL = 'F2F2F2';
const ORDERED = 'ordered';

const HEADINGS = [
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
  HeadingLevel.HEADING_6,
];

type TBlock = Paragraph | Table;

type TContext = {
  /** Depth inside lists, from 0. */
  level: number;
  quoted: boolean;
  /** Each ordered list counts from 1 on its own. */
  nextList: () => number;
};

/** Shrinks a picture to fit the page, keeping its shape. */
export function fitted({ width, height }: { width: number; height: number }) {
  const scale = Math.min(1, MAX_WIDTH / width, MAX_HEIGHT / height);
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

function runsOf(nodes: JSONContent[] = []): ParagraphChild[] {
  return nodes.flatMap((node): ParagraphChild[] => {
    if (node.type == 'hardBreak') return [new TextRun({ text: '', break: 1 })];
    if (node.type != 'text' || !node.text) return [];
    const marks = new Map((node.marks ?? []).map((mark) => [mark.type, mark]));
    const isCode = marks.has('code');
    const href = marks.get('link')?.attrs?.href;
    const run = new TextRun({
      text: node.text,
      bold: marks.has('bold'),
      italics: marks.has('italic'),
      strike: marks.has('strike'),
      ...(isCode && {
        font: CODE_FONT,
        shading: { type: ShadingType.CLEAR, fill: CODE_FILL, color: 'auto' },
      }),
      ...(href && { style: 'Hyperlink' }),
    });
    return [href ? new ExternalHyperlink({ link: href, children: [run] }) : run];
  });
}

const QUOTE = {
  indent: { left: 360 },
  border: { left: { style: BorderStyle.SINGLE, size: 12, color: 'BFBFBF', space: 8 } },
};

function paragraph(children: ParagraphChild[], context: TContext, extra = {}) {
  return new Paragraph({ children, ...(context.quoted && QUOTE), ...extra });
}

function listItems(list: JSONContent, context: TContext): TBlock[] {
  const instance = list.type == 'orderedList' ? context.nextList() : 0;
  const inner = { ...context, level: context.level + 1 };
  return (list.content ?? []).flatMap((item) => {
    const [first, ...rest] = item.content ?? [];
    const box = item.type == 'taskItem' ? [new TextRun(item.attrs?.checked ? '☑ ' : '☐ ')] : [];
    const marker =
      list.type == 'orderedList'
        ? { numbering: { reference: ORDERED, level: context.level, instance } }
        : list.type == 'bulletList'
          ? { bullet: { level: context.level } }
          : { indent: { left: 360 * (context.level + 1) } };
    const head =
      first?.type == 'paragraph'
        ? [paragraph([...box, ...runsOf(first.content)], context, marker)]
        : [paragraph(box, context, marker), ...(first ? blocksOf([first], inner) : [])];
    // Text under the item lines up with the item's own.
    const tail = rest.flatMap((node) =>
      node.type == 'paragraph'
        ? [
            paragraph(runsOf(node.content), context, {
              indent: { left: 720 * (context.level + 1) },
            }),
          ]
        : blocksOf([node], inner)
    );
    return [...head, ...tail];
  });
}

function table(node: JSONContent, context: TContext): Table {
  const rows = node.content ?? [];
  const columns = Math.max(1, ...rows.map((row) => row.content?.length ?? 0));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    // Some editors (Google Docs, LibreOffice) need the widths of the columns as well.
    columnWidths: Array(columns).fill(Math.floor(9000 / columns)),
    rows: rows.map(
      (row) =>
        new TableRow({
          tableHeader: row.content?.[0]?.type == 'tableHeader',
          children: (row.content ?? []).map((cell) => {
            const blocks = blocksOf(cell.content ?? [], { ...context, level: 0, quoted: false });
            return new TableCell({
              columnSpan: cell.attrs?.colspan ?? 1,
              rowSpan: cell.attrs?.rowspan ?? 1,
              ...(cell.type == 'tableHeader' && {
                shading: { type: ShadingType.CLEAR, fill: CODE_FILL, color: 'auto' },
              }),
              // A cell must hold at least one paragraph.
              children: blocks.length ? blocks : [new Paragraph('')],
            });
          }),
        })
    ),
  });
}

function codeBlock(code: string, context: TContext) {
  const runs = code
    .replace(/\n$/, '')
    .split('\n')
    .map(
      (line, index) => new TextRun({ text: line, font: CODE_FONT, break: index ? 1 : undefined })
    );
  return paragraph(runs, context, {
    shading: { type: ShadingType.CLEAR, fill: CODE_FILL, color: 'auto' },
  });
}

function blocksOf(nodes: JSONContent[], context: TContext): TBlock[] {
  return nodes.flatMap((node): TBlock[] => {
    switch (node.type) {
      case 'paragraph':
        return [paragraph(runsOf(node.content), context)];
      case 'heading':
        return [
          paragraph(runsOf(node.content), context, {
            heading: HEADINGS[Math.min(5, Math.max(0, (node.attrs?.level ?? 1) - 1))],
          }),
        ];
      case 'bulletList':
      case 'orderedList':
      case 'taskList':
        return listItems(node, context);
      case 'blockquote':
        return blocksOf(node.content ?? [], { ...context, quoted: true });
      case 'codeBlock':
        return [codeBlock((node.content ?? []).map((text) => text.text ?? '').join(''), context)];
      case 'horizontalRule':
        return [
          new Paragraph({
            children: [],
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'BFBFBF', space: 1 } },
          }),
        ];
      case 'table':
        return [table(node, context)];
      default:
        return node.content ? blocksOf(node.content, context) : [];
    }
  });
}

/** The docs of a page, written in Markdown, as Word blocks. Headings sit below the page's own. */
export function docsBlocks(markdown: string, nextList: () => number): TBlock[] {
  return blocksOf(parseDocs(markdown).content ?? [], { level: 0, quoted: false, nextList });
}

function diagram(page: TDocxPage, context: TContext): TBlock[] {
  if (!page.image) return [codeBlock(page.code, context)];
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new ImageRun({
          type: 'png',
          data: page.image.data,
          transformation: fitted(page.image),
          altText: { name: page.name, description: page.name, title: page.name },
        }),
      ],
    }),
  ];
}

export function toDocx(pages: TDocxPage[]) {
  let lists = 0;
  const context: TContext = { level: 0, quoted: false, nextList: () => ++lists };
  const children = pages.flatMap((page, index) => [
    new Paragraph({
      text: page.name,
      heading: TITLES[page.level ?? 0],
      // Each page of the editor starts a page of its own.
      pageBreakBefore: index > 0,
    }),
    ...diagram(page, context),
    ...(page.docs?.trim() ? docsBlocks(page.docs, context.nextList) : []),
  ]);
  return new Document({
    // A font every editor has, with room between paragraphs, which Markdown always shows.
    styles: {
      default: {
        document: { run: { font: 'Arial', size: 22 }, paragraph: { spacing: { after: 120 } } },
      },
    },
    numbering: {
      config: [
        {
          reference: ORDERED,
          levels: Array.from({ length: 9 }, (_, level) => ({
            level,
            format: [LevelFormat.DECIMAL, LevelFormat.LOWER_LETTER, LevelFormat.LOWER_ROMAN][
              level % 3
            ],
            text: `%${level + 1}.`,
            alignment: AlignmentType.START,
            style: { paragraph: { indent: { left: 720 * (level + 1), hanging: 360 } } },
          })),
        },
      ],
    },
    sections: [{ children }],
  });
}

export const docxBlob = (pages: TDocxPage[]) => Packer.toBlob(toDocx(pages));
