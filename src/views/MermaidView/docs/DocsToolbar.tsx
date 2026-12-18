'use client';

import { Editor, useEditorState } from '@tiptap/react';
import {
  Bold,
  Code,
  Italic,
  Link,
  List,
  ListOrdered,
  ListTodo,
  LucideIcon,
  SquareCode,
  Strikethrough,
  Table,
  TextQuote,
} from 'lucide-react';
import { useState } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/shadcn/select';
import { Toggle } from 'src/components/shadcn/toggle';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import LinkBar from './LinkBar';
import TableBar from './TableBar';

const LEVELS = [1, 2, 3] as const;

type TProps = { editor: Editor };

/** Formatting of the docs, with a second row for the link or table the caret is in. */
export default function DocsToolbar({ editor }: TProps) {
  const text = useMessages(mermaidMessages).docs;
  const [isLinking, setIsLinking] = useState(false);
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive('bold'),
      italic: current.isActive('italic'),
      strike: current.isActive('strike'),
      code: current.isActive('code'),
      bullet: current.isActive('bulletList'),
      ordered: current.isActive('orderedList'),
      task: current.isActive('taskList'),
      quote: current.isActive('blockquote'),
      codeBlock: current.isActive('codeBlock'),
      table: current.isActive('table'),
      link: current.isActive('link'),
      address: (current.getAttributes('link').href as string | undefined) ?? '',
      level: (current.getAttributes('heading').level as number | undefined) ?? 0,
    }),
  });

  const run = () => editor.chain().focus();
  const buttons: [LucideIcon, string, boolean, () => void][] = [
    [Bold, text.bold, active.bold, () => run().toggleBold().run()],
    [Italic, text.italic, active.italic, () => run().toggleItalic().run()],
    [Strikethrough, text.strike, active.strike, () => run().toggleStrike().run()],
    [Code, text.code, active.code, () => run().toggleCode().run()],
    [Link, text.link, active.link || isLinking, () => setIsLinking(!isLinking)],
    [List, text.bullet, active.bullet, () => run().toggleBulletList().run()],
    [ListOrdered, text.ordered, active.ordered, () => run().toggleOrderedList().run()],
    [ListTodo, text.task, active.task, () => run().toggleTaskList().run()],
    [TextQuote, text.quote, active.quote, () => run().toggleBlockquote().run()],
    [SquareCode, text.codeBlock, active.codeBlock, () => run().toggleCodeBlock().run()],
    [
      Table,
      text.table,
      active.table,
      // A table inside a table cannot be written in Markdown.
      () => !active.table && run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    ],
  ];

  function setStyle(value: string) {
    const level = LEVELS.find((item) => `${item}` === value);
    if (level) editor.commands.setHeading({ level });
    else editor.commands.setParagraph();
  }

  return (
    <div className="shrink-0 border-b">
      <div role="toolbar" aria-label={text.toolbar} className="flex flex-wrap items-center p-1">
        <Select value={`${active.level}`} onValueChange={setStyle}>
          <SelectTrigger size="sm" aria-label={text.style} className="mr-1 h-7 w-28">
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            onCloseAutoFocus={(event) => {
              // Back to the text rather than to this field, and at once: `commands.focus` waits for
              // a frame, which loses what is typed right after.
              event.preventDefault();
              editor.view.focus();
            }}
          >
            <SelectItem value="0">{text.text}</SelectItem>
            {LEVELS.map((level) => (
              <SelectItem key={level} value={`${level}`}>
                {text.heading(level)}
              </SelectItem>
            ))}
            {active.level > 3 && (
              <SelectItem value={`${active.level}`} disabled>
                {text.heading(active.level)}
              </SelectItem>
            )}
          </SelectContent>
        </Select>
        {buttons.map(([Icon, label, isOn, onPress]) => (
          <Toggle
            key={label}
            size="sm"
            className="h-7 min-w-7 px-1"
            aria-label={label}
            title={label}
            pressed={isOn}
            // Keeps the selection in the text.
            onMouseDown={(event) => event.preventDefault()}
            onPressedChange={onPress}
          >
            <Icon />
          </Toggle>
        ))}
      </div>
      {(active.link || isLinking) && (
        <LinkBar
          key={active.address}
          editor={editor}
          address={active.address}
          autoFocus={isLinking}
          onDone={() => setIsLinking(false)}
        />
      )}
      {active.table && <TableBar editor={editor} />}
    </div>
  );
}
