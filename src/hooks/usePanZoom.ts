import { RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const MIN_SCALE = 0.2;
const MAX_SCALE = 3;
/** Fitting never blows a small diagram up beyond this. */
const MAX_FIT_SCALE = 1.25;
const FIT_PADDING = { x: 12, top: 12, bottom: 68 };

export type TView = { x: number; y: number; scale: number };
/** A part of the drawing, in its own coordinates. */
export type TBox = { x: number; y: number; width: number; height: number };
type TSize = { width: number; height: number };

/** The corner at the top right where the search and zoom controls cover the drawing. */
const CONTROLS = { width: 480, height: 44 };

const clamp = (scale: number) => Math.min(Math.max(scale, MIN_SCALE), MAX_SCALE);

/** The element under the pointer, inside `root`, that has more to show in the wheel's direction. */
function scrollerAt({ target, deltaX, deltaY }: WheelEvent, root: HTMLElement) {
  const isVertical = Math.abs(deltaY) >= Math.abs(deltaX);
  let next = target as Element | null;
  while (next && next !== root) {
    const element: Element = next;
    next = element.parentElement;
    const hidden = isVertical
      ? element.scrollHeight - element.clientHeight
      : element.scrollWidth - element.clientWidth;
    if (hidden <= 0) continue;
    const { overflowX, overflowY } = getComputedStyle(element);
    if (!/auto|scroll/.test(isVertical ? overflowY : overflowX)) continue;
    const position = isVertical ? element.scrollTop : element.scrollLeft;
    // Positions can be fractions of a pixel on zoomed pages.
    const isAtEnd = (isVertical ? deltaY : deltaX) > 0 ? position >= hidden - 1 : position <= 0;
    return { isAtEnd };
  }
  return null;
}

/**
 * Pan and zoom of one drawing. It follows the drawing's size ("fit") until the user moves it
 * themselves, so a growing diagram stays in view without jumping around under a zoomed-in user.
 * A new `resetKey` means another layout altogether, which is fitted again.
 */
export default function usePanZoom(
  container: RefObject<HTMLElement | null>,
  content: TSize | null,
  resetKey: string
) {
  const [frame, setFrame] = useState<TSize>({ width: 0, height: 0 });
  const [moved, setMoved] = useState<{ view: TView; key: string } | null>(null);
  const manual = moved?.key === resetKey ? moved.view : null;
  const setManual = useCallback(
    (next: TView) => setMoved({ view: next, key: resetKey }),
    [resetKey]
  );

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setFrame({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [container]);

  let fitted: TView = { x: 0, y: 0, scale: 1 };
  if (content && frame.width > 0) {
    const scale = clamp(
      Math.min(
        (frame.width - FIT_PADDING.x * 2) / content.width,
        (frame.height - FIT_PADDING.top - FIT_PADDING.bottom) / content.height,
        MAX_FIT_SCALE
      )
    );
    fitted = {
      scale,
      x: (frame.width - content.width * scale) / 2,
      y: Math.max(
        FIT_PADDING.top,
        (frame.height - FIT_PADDING.bottom - content.height * scale) / 2
      ),
    };
  }
  const view = manual ?? fitted;

  /** Zooms around a point of the frame, its center by default. */
  const zoomAt = useCallback(
    (factor: number, x = frame.width / 2, y = frame.height / 2) => {
      const scale = clamp(view.scale * factor);
      const ratio = scale / view.scale;
      setManual({ scale, x: x - (x - view.x) * ratio, y: y - (y - view.y) * ratio });
    },
    [frame, view.scale, view.x, view.y, setManual]
  );

  const panTo = useCallback(
    (x: number, y: number) => setManual({ scale: view.scale, x, y }),
    [view.scale, setManual]
  );

  /** Brings a part of the drawing into view, zoomed in to at least `minScale`. */
  const reveal = useCallback(
    (box: TBox, minScale = 0) => {
      const scale = clamp(Math.max(view.scale, minScale));
      const left = view.x + box.x * scale;
      const top = view.y + box.y * scale;
      const right = left + box.width * scale;
      const isInView =
        left >= 0 && top >= 0 && right <= frame.width && top + box.height * scale <= frame.height;
      const isCovered = top < CONTROLS.height && right > frame.width - CONTROLS.width;
      if (scale === view.scale && isInView && !isCovered) return;
      setManual({
        scale,
        x: frame.width / 2 - (box.x + box.width / 2) * scale,
        y: frame.height / 2 - (box.y + box.height / 2) * scale,
      });
    },
    [frame, view.scale, view.x, view.y, setManual]
  );

  const fit = useCallback(() => setMoved(null), []);

  // The latest handlers, for the wheel listener that stays registered for the whole gesture.
  const latest = useRef({ view, zoomAt, panTo });
  useLayoutEffect(() => {
    latest.current = { view, zoomAt, panTo };
  });

  // React registers wheel listeners as passive, which cannot stop the page from scrolling. The
  // listener is added once: replaced during a swipe, the browser may take the swipe for its own
  // back and forward gesture.
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const root = document.documentElement;
    function onWheel(event: WheelEvent) {
      const isZoom = event.ctrlKey || event.metaKey;
      // Fields and bars float over the drawing. Those with more content than fits scroll it, and at
      // its end nothing moves: the drawing must not take over halfway through.
      const scroller = isZoom ? null : scrollerAt(event, element!);
      if (scroller && !scroller.isAtEnd) return;
      event.preventDefault();
      if (scroller) return;
      const { view: current, zoomAt: zoom, panTo: pan } = latest.current;
      const box = element!.getBoundingClientRect();
      // A trackpad pinch arrives as a wheel event with `ctrlKey`; plain scrolling pans.
      if (isZoom) {
        const factor = Math.exp(-event.deltaY / 200);
        zoom(factor, event.clientX - box.x, event.clientY - box.y);
      } else {
        pan(current.x - event.deltaX, current.y - event.deltaY);
      }
    }
    // A sideways swipe over the drawing pans it. Browsers start their history gesture from the
    // page's overscroll setting, so it is turned off while the pointer is over the drawing.
    const hold = () => root.style.setProperty('overscroll-behavior-x', 'none');
    const release = () => root.style.removeProperty('overscroll-behavior-x');
    element.addEventListener('wheel', onWheel, { passive: false });
    element.addEventListener('pointerenter', hold);
    element.addEventListener('pointerleave', release);
    return () => {
      element.removeEventListener('wheel', onWheel);
      element.removeEventListener('pointerenter', hold);
      element.removeEventListener('pointerleave', release);
      release();
    };
  }, [container]);

  return { view, zoomAt, panTo, reveal, fit };
}
