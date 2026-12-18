// Search works on the drawing rather than the code, so it covers every kind of diagram.

const LABELS = 'text, foreignObject';
/** Drawn parts that light up or fade as one. */
const PARTS = 'g.node, g.cluster, g.edgeLabel';

/**
 * A text as it is compared: without case, accents and spaces, so that "iam user 1" finds
 * "IAM user1" and "chinh sach" finds "Chính sách", also where a label breaks the line.
 */
export function searchKey(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/\s+/g, '');
}

/** The shapes, and the labels outside of shapes, whose text contains the query. */
export function findInDrawing(svg: Element, query: string): Element[] {
  const key = searchKey(query);
  if (!key) return [];
  const labels = [...svg.querySelectorAll(LABELS)].filter((label) => !label.closest('g.node'));
  return [...svg.querySelectorAll('g.node'), ...labels].filter((element) =>
    searchKey(element.textContent ?? '').includes(key)
  );
}

/** Marks what was found, which makes the rest fade. Nothing fades when nothing was found. */
export function markFound(svg: Element, found: Element[]) {
  svg.querySelectorAll('[data-found]').forEach((item) => item.removeAttribute('data-found'));
  svg.toggleAttribute('data-searching', found.length > 0);
  for (const element of found) {
    (element.closest(PARTS) ?? element).setAttribute('data-found', '');
  }
}
