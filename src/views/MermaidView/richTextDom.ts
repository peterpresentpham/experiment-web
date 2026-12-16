import { NORMAL_SIZE, TRichText, TRun } from 'src/services/mermaid/label-format';

// The text field of a label is a `contenteditable` element: bold, italic and sizes show as they
// are drawn. Its own text is smaller than the diagram's, so sizes in it are relative (`em`). These
// turn its content into runs and back. The browser's own editing commands write `<b>`, `<i>`,
// `<br>`, styled `<span>`s and, in some cases, `<div>` lines; anything else counts as plain text.

const BOLD = new Set(['B', 'STRONG']);
const ITALIC = new Set(['I', 'EM']);
const BLOCK = new Set(['DIV', 'P']);

const emOf = (size: number) => `${+(size / NORMAL_SIZE).toFixed(4)}em`;

export function readRichText(root: HTMLElement): TRichText {
  const lines: TRun[][] = [[]];
  const current = () => lines[lines.length - 1];

  function walk(node: Node, style: Omit<TRun, 'text'>) {
    if (node.nodeType == Node.TEXT_NODE) {
      (node.textContent ?? '').split('\n').forEach((text, index) => {
        if (index > 0) lines.push([]);
        if (text) current().push({ text, ...style });
      });
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName == 'BR') return void lines.push([]);
    const isBlock = BLOCK.has(node.tagName);
    if (isBlock && current().length > 0) lines.push([]);
    const { fontWeight, fontStyle, fontSize } = node.style;
    const size = /^(\d+(?:\.\d+)?)em$/.exec(fontSize)?.[1];
    const inner = {
      bold:
        style.bold || BOLD.has(node.tagName) || Number(fontWeight) >= 600 || fontWeight == 'bold',
      italic: style.italic || ITALIC.has(node.tagName) || fontStyle == 'italic',
      size: size ? Math.round(Number(size) * NORMAL_SIZE) : style.size,
    };
    if (!inner.size || inner.size == NORMAL_SIZE) delete inner.size;
    node.childNodes.forEach((child) => walk(child, inner));
    if (isBlock && node.nextSibling) lines.push([]);
  }

  root.childNodes.forEach((child) => walk(child, { bold: false, italic: false }));
  return lines;
}

export function writeRichText(root: HTMLElement, lines: TRichText) {
  const { ownerDocument: document } = root;
  root.replaceChildren();
  lines.forEach((runs, index) => {
    if (index > 0) root.append(document.createElement('br'));
    for (const run of runs) {
      let node: Node = document.createTextNode(run.text);
      for (const [tag, isOn] of [
        ['i', run.italic],
        ['b', run.bold],
      ] as const) {
        if (!isOn) continue;
        const wrapper = document.createElement(tag);
        wrapper.append(node);
        node = wrapper;
      }
      if (run.size) {
        const wrapper = document.createElement('span');
        wrapper.style.fontSize = emOf(run.size);
        wrapper.append(node);
        node = wrapper;
      }
      root.append(node);
    }
  });
  // A line break at the very end shows only with another one after it.
  if (lines.length > 1 && lines[lines.length - 1].length == 0) {
    root.append(document.createElement('br'));
  }
}

/** The size, in diagram pixels, where the selection starts. */
export function sizeAtCaret(root: HTMLElement) {
  const range = document.getSelection()?.rangeCount ? document.getSelection()!.getRangeAt(0) : null;
  let node: Node | null | undefined = range?.startContainer;
  // A selection that starts between nodes: the size of the next one.
  if (node instanceof Element && range) node = node.childNodes[range.startOffset] ?? node;
  const element = node instanceof Element ? node : node?.parentElement;
  if (!element || !root.contains(element)) return NORMAL_SIZE;
  const ratio =
    parseFloat(getComputedStyle(element).fontSize) / parseFloat(getComputedStyle(root).fontSize);
  return Math.round(ratio * NORMAL_SIZE) || NORMAL_SIZE;
}

/**
 * Sets the size of the selected text. The browser's `fontSize` command knows seven sizes only, so
 * it marks the selection with the largest and the marks are then turned into pixel sizes. Going
 * through the command keeps the browser's undo.
 */
export function setSelectionSize(root: HTMLElement, size: number) {
  document.execCommand('styleWithCSS', false, 'false');
  document.execCommand('fontSize', false, '7');
  const spans: HTMLElement[] = [];
  root.querySelectorAll('font[size="7"]').forEach((font) => {
    const span = document.createElement('span');
    if (size != NORMAL_SIZE) span.style.fontSize = emOf(size);
    span.append(...font.childNodes);
    // Sizes inside the selection give way to the new one.
    span.querySelectorAll<HTMLElement>('[style*="font-size"]').forEach((inner) => {
      inner.style.fontSize = '';
    });
    font.replaceWith(span);
    spans.push(span);
  });
  // Moving the text drops the selection: select it again, so the next step applies to it too.
  if (spans.length) {
    const range = document.createRange();
    const last = spans[spans.length - 1];
    range.setStart(spans[0], 0);
    range.setEnd(last, last.childNodes.length);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
  }
}
