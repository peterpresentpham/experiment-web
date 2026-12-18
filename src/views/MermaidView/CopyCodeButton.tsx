'use client';

import { Copy, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { toFencedCode } from 'src/services/mermaid/document';
import { tidyCode } from 'src/services/mermaid/tidy-code';

type TProps = { code: string };

export default function CopyCodeButton({ code }: TProps) {
  const text = useMessages(mermaidMessages);
  const [isCopying, setIsCopying] = useState(false);

  /** Copies the code in the order that other viewers draw best; the editor keeps its own. */
  async function copy() {
    setIsCopying(true);
    try {
      const fenced = tidyCode(code).then(toFencedCode);
      if (typeof ClipboardItem === 'undefined') {
        await navigator.clipboard.writeText(await fenced);
      } else {
        // Handed over at once: Safari refuses a copy that starts long after the click.
        const blob = fenced.then((content) => new Blob([content], { type: 'text/plain' }));
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
      }
      toast.success(text.editor.copied);
    } catch {
      toast.error(text.share.failed);
    } finally {
      setIsCopying(false);
    }
  }

  return (
    <Button
      size="sm"
      variant="ghost"
      className="ml-auto h-6 px-1.5 text-xs"
      disabled={isCopying}
      onClick={() => void copy()}
    >
      {isCopying ? <LoaderCircle className="animate-spin" /> : <Copy />}
      {text.editor.copy}
    </Button>
  );
}
