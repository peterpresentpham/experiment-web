import { TSequence } from 'src/types/mermaid.type';
import { blocksInDrawOrder, endOf, indexesOf } from './sequence.edit';

// Ties Mermaid's drawing of a sequence diagram to the statements of the code, so that the editor
// can tell what was pressed. Mermaid marks columns with their id, and steps, notes and blocks in
// the order of the code: the n-th step drawn is the n-th step written.

const SVG = 'http://www.w3.org/2000/svg';
/** Half the width of the band around a column's line that takes presses. */
const LIFE_HIT = 10;
const PAD = 4;

/** A height where a new or moved statement would go: before statement `index`. */
export type TSeqAnchor = { y: number; index: number };

export type TSeqLayout = {
  /** Centre of each column, by participant id, in drawing coordinates. */
  columns: { id: string; x: number }[];
  /** Ordered from top to bottom. */
  anchors: TSeqAnchor[];
  /** Below the last statement. */
  bottom: number;
};

function hitRect(parent: Element, box: DOMRect, attributes: Record<string, string>) {
  const rect = document.createElementNS(SVG, 'rect');
  rect.setAttribute('x', `${box.x - PAD}`);
  rect.setAttribute('y', `${box.y - PAD}`);
  rect.setAttribute('width', `${box.width + PAD * 2}`);
  rect.setAttribute('height', `${box.height + PAD * 2}`);
  rect.setAttribute('rx', '4');
  for (const [name, value] of Object.entries(attributes)) rect.setAttribute(name, value);
  parent.append(rect);
  return rect;
}

function union(boxes: DOMRect[]) {
  const left = Math.min(...boxes.map((box) => box.x));
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  return new DOMRect(left, top, right - left, bottom - top);
}

/** The box of an element in the coordinates of the drawing's root. */
function boxOf(root: SVGSVGElement, element: SVGGraphicsElement) {
  const box = element.getBBox();
  const matrix = root.getScreenCTM()!.inverse().multiply(element.getScreenCTM()!);
  const a = new DOMPoint(box.x, box.y).matrixTransform(matrix);
  const b = new DOMPoint(box.x + box.width, box.y + box.height).matrixTransform(matrix);
  return new DOMRect(
    Math.min(a.x, b.x),
    Math.min(a.y, b.y),
    Math.abs(b.x - a.x),
    Math.abs(b.y - a.y)
  );
}

/** Adds the hit areas and returns where columns and statements are. The drawing must be shown. */
export function annotateSequence(root: SVGSVGElement, sequence: TSequence): TSeqLayout {
  const layer = document.createElementNS(SVG, 'g');
  layer.setAttribute('data-seq-layer', '');
  const columns: TSeqLayout['columns'] = [];
  const anchors: TSeqAnchor[] = [];

  // Column heads, top and bottom, and the line between them.
  for (const participant of sequence.participants) {
    const { id } = participant;
    const escaped = CSS.escape(id);
    root
      .querySelectorAll(
        `[data-et="participant"][data-id="${escaped}"], g.actor-bottom[name="${escaped}"]`
      )
      .forEach((head) => head.setAttribute('data-seq-col', id));
    root.querySelectorAll(`rect.actor-bottom[name="${escaped}"]`).forEach((rect) => {
      rect.parentElement?.setAttribute('data-seq-col', id);
    });
    const line = root.querySelector<SVGLineElement>(
      `line[data-et="life-line"][data-id="${escaped}"]`
    );
    if (!line) continue;
    const box = boxOf(root, line);
    columns.push({ id, x: box.x + box.width / 2 });
    hitRect(layer, new DOMRect(box.x - LIFE_HIT + PAD, box.y, LIFE_HIT * 2 - PAD * 2, box.height), {
      'data-seq-life': id,
    });
  }

  const tag = (index: number, boxes: DOMRect[]) =>
    boxes.length && hitRect(layer, union(boxes), { 'data-seq-step': `${index}` });

  // Steps: the text drawn above each line belongs to it.
  const messages = indexesOf(sequence, 'message');
  root.querySelectorAll<SVGGraphicsElement>('[data-et="message"]').forEach((line, n) => {
    const index = messages[n];
    if (index === undefined) return;
    const boxes = [boxOf(root, line)];
    for (let text = line.previousElementSibling; text?.classList.contains('messageText');) {
      boxes.push(boxOf(root, text as SVGGraphicsElement));
      text = text.previousElementSibling;
    }
    // A thin line is hard to hit: the band around it is taller.
    const lineBox = boxes[0];
    boxes[0] = new DOMRect(lineBox.x, lineBox.y - 6, lineBox.width, lineBox.height + 12);
    tag(index, boxes);
    anchors.push({ y: union(boxes).y, index });
  });

  const notes = indexesOf(sequence, 'note');
  root.querySelectorAll<SVGGraphicsElement>('[data-et="note"]').forEach((note, n) => {
    const index = notes[n];
    if (index === undefined) return;
    const box = boxOf(root, note);
    tag(index, [box]);
    anchors.push({ y: box.y, index });
  });

  // Blocks: the label in the corner and the title of each section.
  const blocks = blocksInDrawOrder(sequence);
  const drawn = [
    ...root.querySelectorAll<SVGGraphicsElement>('[data-et="control-structure"]'),
  ].sort((a, b) => Number(a.dataset.id?.slice(1)) - Number(b.dataset.id?.slice(1)));
  drawn.forEach((group, n) => {
    const index = blocks[n];
    if (index === undefined) return;
    const frame = boxOf(root, group);
    const label = [
      ...group.querySelectorAll<SVGGraphicsElement>(':scope > .labelBox, :scope > .loopText'),
    ];
    tag(
      index,
      label.map((element) => boxOf(root, element))
    );
    anchors.push({ y: frame.y, index });
    const end = endOf(sequence, index);
    anchors.push({ y: frame.y + frame.height, index: end });
    // Sections of this block, not of blocks inside it.
    const sections: number[] = [];
    let depth = 0;
    for (let i = index + 1; i < end; i++) {
      const { type } = sequence.statements[i];
      if (type == 'block') depth++;
      else if (type == 'end') depth--;
      else if (type == 'section' && depth == 0) sections.push(i);
    }
    const titles = [...group.querySelectorAll<SVGGraphicsElement>(':scope > .sectionTitle')];
    // The dashed lines between sections, top to bottom, skipping the four sides of the frame.
    const dividers = [...group.querySelectorAll<SVGGraphicsElement>(':scope > .loopLine')]
      .slice(4)
      .map((line) => boxOf(root, line))
      .sort((a, b) => a.y - b.y);
    sections.forEach((section, k) => {
      const title = titles[k];
      const divider = dividers[k];
      const boxes = [title && boxOf(root, title)].filter((box): box is DOMRect => !!box);
      if (divider) boxes.push(new DOMRect(divider.x, divider.y - 4, divider.width, 8));
      tag(section, boxes);
      if (divider) anchors.push({ y: divider.y, index: section });
    });
  });

  root.append(layer);
  anchors.sort((a, b) => a.y - b.y || a.index - b.index);
  const lines = columns.length
    ? [...root.querySelectorAll<SVGGraphicsElement>('line[data-et="life-line"]')].map((line) =>
        boxOf(root, line)
      )
    : [];
  const bottom = lines.length ? Math.max(...lines.map((box) => box.y + box.height)) : 0;
  return { columns, anchors, bottom };
}

/** Where a statement dropped at height `y` goes: before the first statement below it. */
export function anchorAt(layout: TSeqLayout, y: number, statementCount: number) {
  return layout.anchors.find((anchor) => anchor.y > y)?.index ?? statementCount;
}

/** The column whose line is nearest to `x`. */
export function columnAt(layout: TSeqLayout, x: number) {
  let best: { id: string; distance: number } | null = null;
  for (const column of layout.columns) {
    const distance = Math.abs(column.x - x);
    if (!best || distance < best.distance) best = { id: column.id, distance };
  }
  return best?.id ?? null;
}

/** The place among the columns for a column dropped at `x`, counted without the dragged one. */
export function columnSlotAt(layout: TSeqLayout, x: number, dragged?: string) {
  return layout.columns.filter((column) => column.id != dragged && column.x < x).length;
}
