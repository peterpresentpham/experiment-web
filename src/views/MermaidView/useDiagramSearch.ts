'use client';

import { RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { TBox } from 'src/hooks/usePanZoom';
import { findInDrawing, markFound } from 'src/services/mermaid/search';

/** Going to a match zooms in at least this far, where labels can be read. */
const READABLE_SCALE = 0.75;

/** Boxes of the elements inside `host`, before its own zoom, from top to bottom. */
function boxesOf(host: HTMLElement, elements: Element[]): TBox[] {
  const origin = host.getBoundingClientRect();
  const scale = new DOMMatrix(getComputedStyle(host).transform).a || 1;
  return (
    elements
      .map((element) => {
        // The dot for drawing links sticks out of a shape.
        const parts = [...element.children].filter((part) => !part.matches('[data-port]'));
        const rects = (element.matches('g.node') ? parts : [element])
          .map((part) => part.getBoundingClientRect())
          .filter(({ width, height }) => width > 0 && height > 0);
        const left = Math.min(...rects.map((rect) => rect.left));
        const top = Math.min(...rects.map((rect) => rect.top));
        return {
          x: (left - origin.left) / scale,
          y: (top - origin.top) / scale,
          width: (Math.max(...rects.map((rect) => rect.right)) - left) / scale,
          height: (Math.max(...rects.map((rect) => rect.bottom)) - top) / scale,
        };
      })
      // Labels that are not shown have no box.
      .filter(({ width }) => Number.isFinite(width))
      .sort((a, b) => a.y - b.y || a.x - b.x)
  );
}

/** Marks the matches in the drawing and measures them. */
function locate(host: HTMLElement | null, query: string) {
  const drawing = host?.querySelector('svg');
  if (!host || !drawing) return [];
  const found = findInDrawing(drawing, query);
  markFound(drawing, found);
  return boxesOf(host, found);
}

type TOptions = {
  /** Holds the drawing. Its hook has to run first, as it puts the drawing there. */
  host: RefObject<HTMLDivElement | null>;
  svg: string;
  reveal: (box: TBox, minScale?: number) => void;
};

/** Search in the drawing: what matches lights up, and the view moves from one to the next. */
export default function useDiagramSearch({ host, svg, reveal }: TOptions) {
  const input = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [boxes, setBoxes] = useState<TBox[]>([]);
  const [index, setIndex] = useState(0);
  // An edit can leave fewer matches than before.
  const current = Math.min(index, boxes.length - 1);

  // Each edit draws the diagram anew, with its shapes elsewhere.
  const latestQuery = useRef('');
  useLayoutEffect(() => {
    if (latestQuery.current) setBoxes(locate(host.current, latestQuery.current));
  }, [svg, host]);

  function search(text: string) {
    const found = locate(host.current, text);
    latestQuery.current = text;
    setQuery(text);
    setBoxes(found);
    setIndex(0);
    if (found.length) reveal(found[0]);
  }

  function go(step: 1 | -1) {
    if (!boxes.length) return;
    const next = (current + step + boxes.length) % boxes.length;
    setIndex(next);
    reveal(boxes[next], READABLE_SCALE);
  }

  function close() {
    search('');
    setIsOpen(false);
    host.current?.closest<HTMLElement>('.mermaid-canvas')?.focus({ preventScroll: true });
  }

  function open() {
    setIsOpen(true);
    input.current?.select();
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      if (event.key.toLowerCase() != 'f') return;
      const target = event.target as Element;
      // The code and the docs are searched by the browser. So is the page, on pressing it twice.
      if (target === input.current || target.closest?.('[role="dialog"]')) return;
      const isField = target.closest?.('input, textarea, [contenteditable]');
      if (isField && !target.closest('.mermaid-canvas')) return;
      event.preventDefault();
      setIsOpen(true);
      input.current?.focus();
      input.current?.select();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return { input, isOpen, query, boxes, current, open, search, go, close };
}

export type TDiagramSearch = ReturnType<typeof useDiagramSearch>;
