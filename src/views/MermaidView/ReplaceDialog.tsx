'use client';

import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from 'src/components/shadcn/dialog';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TOpenChoice } from './useDiagramFile';

type TProps = {
  question: { canAdd: boolean; answer: (choice: TOpenChoice) => void } | null;
};

/** Asked before an opened file takes the place of unsaved pages. */
export default function ReplaceDialog({ question }: TProps) {
  const { replace, cancel } = useMessages(mermaidMessages).pages;

  return (
    <Dialog open={!!question} onOpenChange={(isOpen) => !isOpen && question?.answer(null)}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>{replace.title}</DialogHeader>
        <p className="text-sm text-muted-foreground">{replace.text}</p>
        <DialogFooter>
          <Button variant="ghost" onClick={() => question?.answer(null)}>
            {cancel}
          </Button>
          {question?.canAdd && (
            <Button variant="outline" onClick={() => question.answer('add')}>
              {replace.add}
            </Button>
          )}
          <Button variant="destructive" onClick={() => question?.answer('replace')}>
            {replace.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
