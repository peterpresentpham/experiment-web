'use client';

import dynamic from 'next/dynamic';
import { TabsContent } from 'src/components/shadcn/tabs';
import { cn } from 'src/lib/utils';
import { useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';
import CodePanel from './CodePanel';
import DocsLoading from './docs/DocsLoading';

// The editor is large and not every visit writes docs: it is downloaded when first shown.
const DocsPanel = dynamic(() => import('./docs/DocsPanel'), { ssr: false, loading: DocsLoading });

type TProps = {
  tab: TMermaidTab;
  className?: string;
  code: string;
  status: 'checking' | 'valid' | 'invalid';
  errorLine: number | null;
};

const CONTENT = 'flex min-h-0 flex-col';

/** The panel next to the diagram: its code, or the docs written about it. See `MermaidHeader`. */
export default function SidePanel({ tab, className, code, status, errorLine }: TProps) {
  const setDocs = useMermaidStore((state) => state.fn.setDocs);
  // The editor reads the docs once: written from outside, such as a shape's note, it starts again.
  const docsRevision = useMermaidStore((state) => state.docsRevision);

  return (
    <section
      className={cn(
        'flex h-[calc(100dvh-14rem)] min-h-80 min-w-0 flex-col overflow-hidden rounded-md border bg-card lg:h-auto lg:min-h-0',
        className
      )}
    >
      <TabsContent value="code" className={CONTENT}>
        <CodePanel code={code} status={status} errorLine={errorLine} />
      </TabsContent>
      <TabsContent value="docs" className={CONTENT}>
        <DocsPanel
          key={docsRevision}
          docs={tab.docs ?? ''}
          onChange={(docs) => setDocs(tab.id, docs)}
        />
      </TabsContent>
    </section>
  );
}
