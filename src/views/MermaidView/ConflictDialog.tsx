'use client';

import { useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from 'src/components/shadcn/dialog';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

type TProps = {
  fileName: string;
  onUseFile: () => void;
  onUseEditor: () => void;
};

/** Shown while the project file differs from what was last saved. Put off, it stays as a button. */
export default function ConflictDialog({ fileName, onUseFile, onUseEditor }: TProps) {
  const { conflict } = useMessages(mermaidMessages).pages.project;
  const [isOpen, setIsOpen] = useState(true);

  return (
    <>
      <Button
        size="sm"
        variant="destructive"
        className="ml-auto h-7"
        onClick={() => setIsOpen(true)}
      >
        {conflict.status}
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>{conflict.title(fileName)}</DialogHeader>
          <p className="text-sm text-muted-foreground">{conflict.text}</p>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsOpen(false)}>
              {conflict.later}
            </Button>
            <Button variant="outline" onClick={onUseEditor}>
              {conflict.useEditor}
            </Button>
            <Button onClick={onUseFile}>{conflict.useFile}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
