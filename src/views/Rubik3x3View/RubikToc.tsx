'use client';

import { Menu } from 'lucide-react';
import Link from 'src/components/AppLink';
import { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from 'src/components/shadcn/sheet';
import { cn } from 'src/lib/utils';
import type { TTocChapter } from 'src/services/rubik/book.utils';

type TProps = {
  chapters: Array<TTocChapter>;
  /** Chapter shown on this page. */
  currentId: string;
  labels: { contents: string; open: string };
  /** Related pages listed under the chapters. */
  links: Array<{ href: string; label: string }>;
};

// A heading counts as "current" once it has scrolled above this line, just under the sticky bar.
const ACTIVE_LINE_PX = 140;

/** Id of the last section that has scrolled past the active line, if any. */
function passedId(ids: Array<string>): string {
  let current = '';
  for (const id of ids) {
    const element = document.getElementById(id);
    if (element && element.getBoundingClientRect().top <= ACTIVE_LINE_PX) current = id;
  }
  return current;
}

function useActiveSection(chapter: TTocChapter | undefined) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const ids = chapter?.sections.map((section) => section.id) ?? [];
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
  }, [chapter]);

  return active;
}

/**
 * Table of contents: a sticky bar naming where the reader is, which opens a drawer with every
 * chapter page and the sections of the current one.
 */
export default function RubikToc({ chapters, currentId, labels, links }: TProps) {
  const current = chapters.find((chapter) => chapter.id === currentId);
  const active = useActiveSection(current);
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const place = current?.sections.find((section) => section.id === active) ?? current;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <nav
        aria-label={labels.contents}
        className="sticky top-(--header-height) z-20 -mx-4 flex items-center gap-3 border-b bg-background px-4 py-2"
      >
        <SheetTrigger
          aria-label={labels.open}
          className="flex shrink-0 cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-muted"
        >
          <Menu className="size-4" />
          {labels.contents}
        </SheetTrigger>
        <span className="truncate text-sm text-muted-foreground">{place?.title}</span>
      </nav>

      <SheetContent
        aria-describedby={undefined}
        className="right-auto left-0 border-r border-l-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left"
      >
        <SheetTitle>{labels.contents}</SheetTitle>
        <div className="-mx-2 min-h-0 flex-1 overflow-y-auto">
          <ul className="space-y-1 text-sm">
            {chapters.map((chapter) => {
              const here = chapter.id === currentId;
              return (
                <li key={chapter.id}>
                  <Link
                    href={chapter.href}
                    onClick={close}
                    aria-current={here ? 'page' : undefined}
                    className={cn(
                      'block rounded-md px-2 py-1.5 hover:bg-muted',
                      here ? 'font-semibold text-foreground' : 'text-muted-foreground'
                    )}
                  >
                    {chapter.title}
                  </Link>
                  {here && (
                    <ul className="mt-1 mb-2 ml-3 space-y-0.5 border-l pl-2">
                      {chapter.sections.map((section) => (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            onClick={close}
                            aria-current={section.id === active ? 'location' : undefined}
                            className={cn(
                              'block rounded-md px-2 py-1 text-xs hover:bg-muted',
                              section.id === active
                                ? 'bg-muted font-medium text-foreground'
                                : 'text-muted-foreground'
                            )}
                          >
                            {section.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <ul className="mt-3 space-y-1 border-t pt-3 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block rounded-md px-2 py-1.5 hover:bg-muted">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
