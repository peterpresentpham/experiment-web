'use client';

import { Editor } from '@tiptap/react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

/** Rows and columns of the table the caret is in. */
export default function TableBar({ editor }: { editor: Editor }) {
  const text = useMessages(mermaidMessages).docs;
  const run = () => editor.chain().focus();
  const actions: [string, () => void][] = [
    [text.addRow, () => run().addRowAfter().run()],
    [text.addColumn, () => run().addColumnAfter().run()],
    [text.removeRow, () => run().deleteRow().run()],
    [text.removeColumn, () => run().deleteColumn().run()],
    [text.removeTable, () => run().deleteTable().run()],
  ];
  return (
    <div className="flex flex-wrap gap-1 border-t p-1">
      {actions.map(([label, onClick]) => (
        <Button
          key={label}
          size="sm"
          variant="ghost"
          className="h-6 px-1.5 text-xs"
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
