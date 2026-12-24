'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import useActiveSection from 'src/hooks/useActiveSection';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { cn } from 'src/lib/utils';
import ReadingProgress from './ReadingProgress';

type THeading = { id: string; title: string };

/** The section headings under `root`, in page order. */
function readHeadings(root: HTMLElement): THeading[] {
  return [...root.querySelectorAll<HTMLElement>('h2[id]')].map((element) => ({
    id: element.id,
    title: element.textContent ?? '',
  }));
}

/**
 * A long article with its contents beside it on wide screens. The contents follow what is on the
 * page, so switching to another level tab lists that level's sections.
 */
export default function ReadingFrame({ children }: { children: ReactNode }) {
  const { ui } = useMessages(commonMessages);
  const content = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<THeading[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const active = useActiveSection(ids);

  useEffect(() => {
    const root = content.current;
    if (!root) return;
    let known = '';
    const update = () => {
      const next = readHeadings(root);
      const key = next.map(({ id }) => id).join();
      if (key === known) return;
      known = key;
      setHeadings(next);
      setIds(next.map(({ id }) => id));
    };
    const frame = requestAnimationFrame(update);
    const observer = new MutationObserver(update);
    observer.observe(root, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_15rem] xl:gap-10">
      <ReadingProgress />
      <div ref={content} className="min-w-0">
        {children}
      </div>
      {headings.length > 0 && (
        <nav
          aria-label={ui.onThisPage}
          className="scroll-slim sticky top-24 mt-6 hidden max-h-[calc(100dvh-8rem)] self-start overflow-y-auto xl:block"
        >
          <p className="mb-2 text-sm font-semibold">{ui.onThisPage}</p>
          <ul className="border-l text-sm">
            {headings.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={id === active ? 'location' : undefined}
                  className={cn(
                    '-ml-px block border-l-2 py-1 pl-3 transition-colors hover:text-foreground',
                    id === active
                      ? 'border-primary font-medium text-foreground'
                      : 'border-transparent text-muted-foreground'
                  )}
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
