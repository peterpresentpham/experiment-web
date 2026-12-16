'use client';

import { Keyboard } from 'lucide-react';
import { useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogHeader } from 'src/components/shadcn/dialog';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

/** The keys and gestures of the editor, behind a button. */
export default function ShortcutsDialog() {
  const { shortcuts } = useMessages(mermaidMessages);
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        aria-label={shortcuts.title}
        title={shortcuts.title}
        onClick={() => setIsOpen(true)}
      >
        <Keyboard />
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          aria-describedby={undefined}
          className="scroll-slim max-h-[85dvh] overflow-y-auto"
        >
          <DialogHeader>{shortcuts.title}</DialogHeader>
          {shortcuts.groups.map((group) => (
            <section key={group.title}>
              <h3 className="mb-1 text-sm font-medium">{group.title}</h3>
              <dl className="divide-y text-sm">
                {group.items.map(([keys, action]) => (
                  <div key={keys} className="grid grid-cols-2 gap-3 py-1.5">
                    <dt>
                      <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                        {keys}
                      </kbd>
                    </dt>
                    <dd className="text-muted-foreground">{action}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </DialogContent>
      </Dialog>
    </>
  );
}
