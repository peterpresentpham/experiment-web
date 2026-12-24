'use client';

import { useCallback, useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from 'src/components/shadcn/dialog';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

type TAnswer = (canRewrite: boolean) => void;

/** Asks through `RewriteDialog` and waits for the answer. */
export function useRewriteChoice() {
  const [answer, setAnswer] = useState<TAnswer | null>(null);
  const ask = useCallback(
    () =>
      new Promise<boolean>((resolve) => {
        setAnswer(() => (canRewrite: boolean) => {
          setAnswer(null);
          resolve(canRewrite);
        });
      }),
    []
  );
  return { answer, ask };
}

/** Asked before opening a file whose text would be laid out anew on saving. */
export default function RewriteDialog({ answer }: { answer: TAnswer | null }) {
  const { pages } = useMessages(mermaidMessages);

  return (
    <Dialog open={!!answer} onOpenChange={(isOpen) => !isOpen && answer?.(false)}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>{pages.project.rewriteTitle}</DialogHeader>
        <p className="text-sm text-muted-foreground">{pages.project.rewriteNote}</p>
        <DialogFooter>
          <Button variant="outline" onClick={() => answer?.(false)}>
            {pages.cancel}
          </Button>
          <Button onClick={() => answer?.(true)}>{pages.project.rewriteConfirm}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
