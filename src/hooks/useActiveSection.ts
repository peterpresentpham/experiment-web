import { useEffect, useState } from 'react';

// A heading counts as "current" once it has scrolled above this line, just under the sticky bars.
const ACTIVE_LINE_PX = 160;

/** Id of the last section that has scrolled past the active line, if any. */
function passedId(ids: Array<string>): string {
  let current = '';
  for (const id of ids) {
    const element = document.getElementById(id);
    if (element && element.getBoundingClientRect().top <= ACTIVE_LINE_PX) current = id;
  }
  return current;
}

/** The section being read. `ids` are in page order and must be stable between renders. */
export default function useActiveSection(ids: Array<string>) {
  const [active, setActive] = useState('');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setActive(passedId(ids));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [ids]);

  return active;
}
