'use client';

import { useEffect, useRef } from 'react';

/** A thin bar under the header that fills up as the page is read. */
export default function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);

  // Written straight to the element: a render per scrolled frame would be wasted, and an animation
  // library for one bar would weigh more than the rest of the page's own code.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const { scrollHeight, clientHeight, scrollTop } = document.documentElement;
      const total = scrollHeight - clientHeight;
      const progress = total > 0 ? Math.min(scrollTop / total, 1) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    // The page also gets longer or shorter, such as with another tab or chapter.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    return () => {
      window.removeEventListener('scroll', schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      ref={bar}
      aria-hidden
      style={{ transform: 'scaleX(0)' }}
      className="fixed inset-x-0 top-(--header-height) z-40 h-0.5 origin-left bg-primary"
    />
  );
}
