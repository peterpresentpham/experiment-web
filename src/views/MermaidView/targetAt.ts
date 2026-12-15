import type { TTarget } from 'src/services/mermaid/drag';

/** The part of the drawing an element belongs to. */
export function targetAt(element: Element | null): TTarget | null {
  const node = element?.closest('[data-node]')?.getAttribute('data-node');
  if (node) return { type: 'node', id: node };
  const link = element?.closest('[data-link]')?.getAttribute('data-link');
  if (link != null) return { type: 'edge', index: Number(link) };
  const frame = element?.closest('[data-frame]')?.getAttribute('data-frame');
  if (frame) {
    return { type: 'frame', id: frame, onTitle: !!element!.closest('[data-frame-title]') };
  }
  return null;
}

/**
 * What a press on the element would drag: a node, or a frame by its title. An empty frame is drawn
 * as a box without a title strip, so all of it drags.
 */
export function draggedAt(element: Element) {
  const target = targetAt(element);
  if (target?.type === 'node') return { type: 'node' as const, id: target.id };
  if (target?.type !== 'frame') return null;
  const isBackground = !target.onTitle && element.closest('[data-frame].cluster');
  return isBackground ? null : { type: 'frame' as const, id: target.id };
}
