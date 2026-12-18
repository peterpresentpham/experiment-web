'use client';

import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

type TProps = {
  docs: string;
  onChange: (docs: string) => void;
};

/** The docs as plain Markdown. */
export default function DocsSource({ docs, onChange }: TProps) {
  const text = useMessages(mermaidMessages).docs;
  return (
    <>
      <p className="shrink-0 border-b bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
        {text.raw}
      </p>
      <textarea
        aria-label={text.editor}
        value={docs}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-0 flex-1 resize-none bg-transparent px-3 py-2 font-mono text-base leading-6 outline-none md:text-[13px]"
      />
    </>
  );
}
