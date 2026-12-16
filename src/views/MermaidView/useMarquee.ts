'use client';

import { PointerEvent, RefObject, useRef, useState } from 'react';

type TRect = { left: number; top: number; right: number; bottom: number };

const rectBetween = (x1: number, y1: number, x2: number, y2: number): TRect => ({
  left: Math.min(x1, x2),
  top: Math.min(y1, y2),
  right: Math.max(x1, x2),
  bottom: Math.max(y1, y2),
});

/** Ids of the shapes the rectangle touches, and of the frames it surrounds. */
function idsIn(container: Element, area: TRect) {
  const ids: string[] = [];
  container.querySelectorAll('[data-node], [data-frame]').forEach((element) => {
    const box = element.getBoundingClientRect();
    const node = element.getAttribute('data-node');
    const isHit = node
      ? box.left < area.right &&
        box.right > area.left &&
        box.top < area.bottom &&
        box.bottom > area.top
      : box.left >= area.left &&
        box.right <= area.right &&
        box.top >= area.top &&
        box.bottom <= area.bottom;
    if (isHit) ids.push(node ?? element.getAttribute('data-frame')!);
  });
  return ids;
}

/** A selection rectangle drawn with the pointer. */
export default function useMarquee(
  container: RefObject<HTMLElement | null>,
  onSelect: (ids: string[]) => void
) {
  const start = useRef<{ x: number; y: number } | null>(null);
  /** Position within the container, for drawing it. */
  const [box, setBox] = useState<TRect | null>(null);

  function begin(event: PointerEvent) {
    start.current = { x: event.clientX, y: event.clientY };
  }

  function move(event: PointerEvent) {
    if (!start.current) return false;
    const origin = container.current!.getBoundingClientRect();
    const { x, y } = start.current;
    setBox(
      rectBetween(x - origin.x, y - origin.y, event.clientX - origin.x, event.clientY - origin.y)
    );
    return true;
  }

  function end(event: PointerEvent) {
    if (!start.current) return false;
    const { x, y } = start.current;
    onSelect(idsIn(container.current!, rectBetween(x, y, event.clientX, event.clientY)));
    cancel();
    return true;
  }

  function cancel() {
    start.current = null;
    setBox(null);
  }

  return { box, begin, move, end, cancel };
}
