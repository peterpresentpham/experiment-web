'use client';

import { AArrowDown, AArrowUp, Bold, Italic } from 'lucide-react';
import { CSSProperties, RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { cn } from 'src/lib/utils';
import { labelOf, richTextOf, stepSize } from 'src/services/mermaid/label-format';
import { readRichText, setSelectionSize, sizeAtCaret, writeRichText } from './richTextDom';

type TProps = {
  ref?: RefObject<HTMLElement | null>;
  /** Name of the field, read out and shown while it is empty. */
  label: string;
  /** The label as written in the code. */
  value: string;
  onChange: (value: string) => void;
  /** Enter. Shift+Enter breaks the line. */
  onDone: () => void;
  /** Escape; the same as Enter when missing. */
  onCancel?: () => void;
  onBlur?: () => void;
  /** Bold, italic and size buttons next to the field. */
  hasToolbar?: boolean;
  autoFocus?: boolean;
  className?: string;
  toolbarClassName?: string;
  style?: CSSProperties;
};

// `execCommand` is deprecated but still the only way to style a selection in an editable element
// that keeps the browser's own undo, caret and input methods working.
const run = (command: string, value?: string) => document.execCommand(command, false, value);

/** A text field with bold, italic and sizes, for the label of a shape. */
export default function RichLabel(props: TProps) {
  const { label, value, onChange, onDone, hasToolbar, className } = props;
  const { panel } = useMessages(mermaidMessages);
  const own = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState({ bold: false, italic: false });
  const [size, setSize] = useState(0);

  // Changes from outside, such as undo or typing in the code, replace the content.
  useLayoutEffect(() => {
    const element = own.current!;
    if (labelOf(readRichText(element)) !== value) writeRichText(element, richTextOf(value));
  }, [value]);

  useLayoutEffect(() => {
    if (props.ref) props.ref.current = own.current;
    if (props.autoFocus) {
      own.current!.focus();
      window.getSelection()?.selectAllChildren(own.current!);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The buttons show the style where the caret is.
  useEffect(() => {
    function onSelection() {
      if (!own.current?.contains(document.getSelection()?.anchorNode ?? null)) return;
      setActive({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
      });
      setSize(sizeAtCaret(own.current));
    }
    document.addEventListener('selectionchange', onSelection);
    return () => document.removeEventListener('selectionchange', onSelection);
  }, []);

  function format(command: 'bold' | 'italic') {
    own.current!.focus();
    run(command);
  }

  function resize(direction: 1 | -1) {
    const element = own.current!;
    element.focus();
    // With nothing selected, the size goes to the whole label.
    if (document.getSelection()?.isCollapsed) document.getSelection()?.selectAllChildren(element);
    const next = stepSize(sizeAtCaret(element), direction);
    setSelectionSize(element, next);
    setSize(next);
    onChange(labelOf(readRichText(element)));
  }

  const buttons = [
    { command: 'bold' as const, icon: <Bold />, name: panel.bold },
    { command: 'italic' as const, icon: <Italic />, name: panel.italic },
  ];

  return (
    <>
      <div
        ref={own}
        role="textbox"
        aria-multiline
        aria-label={label}
        data-placeholder={label}
        style={props.style}
        contentEditable
        suppressContentEditableWarning
        onInput={() => onChange(labelOf(readRichText(own.current!)))}
        onBlur={props.onBlur}
        onPaste={(event) => {
          // Only the words: formatting from elsewhere has no place in a label.
          event.preventDefault();
          run('insertText', event.clipboardData.getData('text/plain'));
        }}
        onKeyDown={(event) => {
          // Enter while composing belongs to the input method, as with Vietnamese Telex.
          if (event.nativeEvent.isComposing) return;
          const key = event.key.toLowerCase();
          if (event.metaKey || event.ctrlKey) {
            if (key == 'b' || key == 'i') {
              event.preventDefault();
              run(key == 'b' ? 'bold' : 'italic');
            } else if (event.shiftKey && (event.code == 'Comma' || event.code == 'Period')) {
              event.preventDefault();
              resize(event.code == 'Period' ? 1 : -1);
            } else if (key == 'u') event.preventDefault();
            return;
          }
          if (event.key == 'Enter' && event.shiftKey) {
            event.preventDefault();
            run('insertLineBreak');
          } else if (event.key == 'Enter') {
            event.preventDefault();
            onDone();
          } else if (event.key == 'Escape') {
            event.preventDefault();
            (props.onCancel ?? onDone)();
          }
        }}
        className={cn(
          'max-h-24 min-h-8 w-48 overflow-auto rounded-md border border-input bg-background px-3 py-1 text-sm break-words whitespace-pre-wrap shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50',
          'empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)]',
          className
        )}
      />
      {hasToolbar && (
        <div className={cn('flex items-center', props.toolbarClassName)}>
          {buttons.map(({ command, icon, name }) => (
            <Button
              key={command}
              size="sm"
              variant={active[command] ? 'secondary' : 'ghost'}
              aria-pressed={active[command]}
              aria-label={name}
              title={name}
              // Keeps the selection in the field.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => format(command)}
            >
              {icon}
            </Button>
          ))}
          {[
            { direction: -1 as const, icon: <AArrowDown />, name: panel.smaller },
            { direction: 1 as const, icon: <AArrowUp />, name: panel.larger },
          ].map(({ direction, icon, name }) => (
            <Button
              key={direction}
              size="sm"
              variant="ghost"
              aria-label={name}
              title={name}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => resize(direction)}
            >
              {icon}
            </Button>
          ))}
          <span className="w-6 text-center text-xs text-muted-foreground tabular-nums" aria-hidden>
            {size || ''}
          </span>
        </div>
      )}
    </>
  );
}
