import { RefObject, useCallback, useEffect, useState } from 'react';

const MIN_SCALE = 0.2;
const MAX_SCALE = 3;
/** Fitting never blows a small diagram up beyond this. */
const MAX_FIT_SCALE = 1.25;
const FIT_PADDING = { x: 12, top: 12, bottom: 68 };

export type TView = { x: number; y: number; scale: number };
type TSize = { width: number; height: number };

const clamp = (scale: number) => Math.min(Math.max(scale, MIN_SCALE), MAX_SCALE);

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

  const fit = useCallback(() => setMoved(null), []);

  // React registers wheel listeners as passive, which cannot stop the page from scrolling.
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    function onWheel(event: WheelEvent) {
      event.preventDefault();
      const box = element!.getBoundingClientRect();
      // A trackpad pinch arrives as a wheel event with `ctrlKey`; plain scrolling pans.
      if (event.ctrlKey || event.metaKey) {
        const factor = Math.exp(-event.deltaY / 200);
        zoomAt(factor, event.clientX - box.x, event.clientY - box.y);
      } else {
        panTo(view.x - event.deltaX, view.y - event.deltaY);
      }
    }
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, [container, view.x, view.y, zoomAt, panTo]);

  return { view, zoomAt, panTo, fit };
}
