'use client';

import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from 'src/components/shadcn/dialog';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

type TProps = {
  /** Name of the page about to go, or null while the dialog is closed. */
  name: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteTabDialog({ name, onCancel, onConfirm }: TProps) {
  const { pages } = useMessages(mermaidMessages);

  return (
    <Dialog open={name !== null} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>{pages.confirmTitle(name ?? '')}</DialogHeader>
        <p className="text-sm text-muted-foreground">{pages.confirmText}</p>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            {pages.cancel}
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            {pages.remove}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
