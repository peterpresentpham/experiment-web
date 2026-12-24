'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { MouseEvent, ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import ReadingProgress from 'src/components/article/ReadingProgress';
import { Button } from 'src/components/shadcn/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/shadcn/select';
import { useMessages } from 'src/i18n/client';
import { blogMessages } from 'src/i18n/messages/blog/client';
import { cn } from 'src/lib/utils';

export type TThesisPart = {
  /** Id of the part's own element, used in the address; empty for the first one. */
  anchor: string;
  title: string;
  content: ReactNode;
};

const PART_ATTRIBUTE = 'data-thesis-part';

/** The index of the part that holds the element `id`, or null when there is none. */
function partOf(id: string) {
  const part = document.getElementById(id)?.closest(`[${PART_ATTRIBUTE}]`);
  return part ? Number(part.getAttribute(PART_ATTRIBUTE)) : null;
}

const idInHash = (hash: string) => decodeURIComponent(hash.slice(1));

/**
 * Shows one part of the thesis at a time. The others stay on the page, hidden: the numbers of
 * chapters, figures and references are counted in the document. A link to anything in another part
 * brings that part up first.
 */
export default function ThesisReader({ parts }: { parts: Array<TThesisPart> }) {
  const { thesis } = useMessages(blogMessages);
  const [active, setActive] = useState(0);
  // What to scroll to once the part that holds it is shown; empty for the top of the page.
  const target = useRef<string | null>(null);
  const [jumps, setJumps] = useState(0);

  const goTo = useCallback((index: number, id: string) => {
    target.current = id;
    setActive(index);
    setJumps((count) => count + 1);
  }, []);

  useEffect(() => {
    function followHash() {
      const id = idInHash(window.location.hash);
      const index = id ? partOf(id) : 0;
      if (index !== null) goTo(index, id);
    }
    // Next frame: the parts are read from the document.
    const frame = window.location.hash ? requestAnimationFrame(followHash) : 0;
    window.addEventListener('popstate', followHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('popstate', followHash);
    };
  }, [goTo]);

  useEffect(() => {
    if (target.current === null) return;
    const element = target.current ? document.getElementById(target.current) : null;
    if (element) element.scrollIntoView();
    else window.scrollTo(0, 0);
    target.current = null;
  }, [active, jumps]);

  function openPart(index: number) {
    const { anchor } = parts[index];
    window.history.pushState(null, '', anchor ? `#${anchor}` : window.location.pathname);
    goTo(index, '');
  }

  function onClick(event: MouseEvent<HTMLElement>) {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link = (event.target as HTMLElement).closest('a');
    if (!link?.hash || link.pathname !== window.location.pathname) return;
    const id = idInHash(link.hash);
    const index = partOf(id);
    if (index === null) return;
    // Handled here instead of by the router, which looks for the target while it is still hidden.
    event.preventDefault();
    event.stopPropagation();
    window.history.pushState(null, '', link.hash);
    goTo(index, id);
  }

  return (
    <div onClickCapture={onClick} className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
      <ReadingProgress />
      <nav aria-label={thesis.contents} className="sticky top-24 hidden self-start lg:block">
        <ul className="flex flex-col gap-1 text-sm">
          {parts.map(({ title }, index) => (
            <li key={title}>
              <button
                type="button"
                aria-current={index === active ? 'page' : undefined}
                onClick={() => openPart(index)}
                className={cn(
                  'w-full cursor-pointer rounded-lg px-3 py-1.5 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring',
                  index === active
                    ? 'bg-accent font-medium text-accent-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                )}
              >
                {title}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="min-w-0">
        <div className="sticky top-(--header-height) z-10 -mx-4 mb-4 border-b bg-background px-4 py-2 lg:hidden">
          <Select value={String(active)} onValueChange={(value) => openPart(Number(value))}>
            <SelectTrigger aria-label={thesis.contents} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {parts.map(({ title }, index) => (
                <SelectItem key={title} value={String(index)}>
                  {title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {parts.map(({ title, content }, index) => (
          <article
            key={title}
            {...{ [PART_ATTRIBUTE]: index }}
            className={cn('max-w-3xl', index !== active && 'hidden')}
          >
            {content}
          </article>
        ))}
        <div className="mt-12 flex max-w-3xl justify-between gap-3 border-t pt-4">
          {active > 0 && (
            <Button
              variant="outline"
              className="min-w-0 shrink"
              onClick={() => openPart(active - 1)}
            >
              <ArrowLeft aria-hidden />
              <span className="truncate">{parts[active - 1].title}</span>
            </Button>
          )}
          {active < parts.length - 1 && (
            <Button className="ml-auto min-w-0 shrink" onClick={() => openPart(active + 1)}>
              <span className="truncate">{parts[active + 1].title}</span>
              <ArrowRight aria-hidden />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
