import { ArrowLeft, ArrowRight } from 'lucide-react';
import Link from 'src/components/AppLink';
import type { TTocChapter } from 'src/services/rubik/book.utils';
import { cn } from 'src/lib/utils';

type TProps = {
  previous?: TTocChapter;
  next?: TTocChapter;
  labels: { previous: string; next: string };
};

const CARD = 'flex flex-col gap-1 rounded-md border p-3 hover:bg-muted';

/** Links to the chapters before and after this one, at the end of the page. */
export default function ChapterPager({ previous, next, labels }: TProps) {
  return (
    <div className="mt-12 grid gap-3 border-t pt-6 sm:grid-cols-2">
      {previous && (
        <Link href={previous.href} className={CARD}>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowLeft className="size-3" />
            {labels.previous}
          </span>
          <span className="font-medium">{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link href={next.href} className={cn(CARD, 'items-end text-right sm:col-start-2')}>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            {labels.next}
            <ArrowRight className="size-3" />
          </span>
          <span className="font-medium">{next.title}</span>
        </Link>
      )}
    </div>
  );
}
