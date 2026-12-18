'use client';

import { Copy, Info } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from 'src/components/shadcn/dialog';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

// Pages may not link to a browser's own settings, so the address is there to copy.
const BRAVE_SETTING = 'brave://flags/#file-system-access-api';

/** Tells users of browsers without file access how to save, and how to get autosave. */
export default function NoAutosaveDialog() {
  const { noAutosave: text } = useMessages(mermaidMessages).pages;
  const [isOpen, setIsOpen] = useState(false);
  // Only Brave has this property. Read when shown, as it is missing on the server.
  const isBrave = isOpen && 'brave' in navigator;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(BRAVE_SETTING);
      toast.success(text.copied);
    } catch {
      // The address can still be selected by hand.
    }
  }

  return (
    <>
      <Button size="sm" variant="ghost" className="h-7" onClick={() => setIsOpen(true)}>
        <Info /> {text.label}
      </Button>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>{text.title}</DialogHeader>
          <p className="text-sm text-muted-foreground">{text.text}</p>
          {isBrave ? (
            <div className="flex flex-col gap-2 text-sm">
              <p>{text.brave}</p>
              <ol className="list-decimal space-y-1 pl-5">
                {text.braveSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <div className="flex flex-wrap items-center gap-2">
                <code className="rounded-md bg-muted px-2 py-1 text-xs break-all select-all">
                  {BRAVE_SETTING}
                </code>
                <Button size="sm" variant="outline" onClick={() => void copyAddress()}>
                  <Copy /> {text.copyAddress}
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm">{text.other}</p>
          )}
          <DialogFooter>
            <Button onClick={() => setIsOpen(false)}>{text.close}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
