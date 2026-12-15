'use client';

import { KeyboardEvent, useMemo, useRef } from 'react';
import { cn } from 'src/lib/utils';
import { highlightLine, TTokenKind } from 'src/services/mermaid/highlight';

const INDENT = '    ';

const COLORS: Record<TTokenKind, string> = {
  keyword: 'text-primary font-semibold',
  comment: 'text-muted-foreground italic',
  string: 'text-success',
  label: 'text-success',
  link: 'text-info',
  punctuation: 'text-muted-foreground',
  plain: 'text-foreground',
};

// The highlighted copy and the textarea must lay out text identically.
const TEXT = 'font-mono text-base leading-6 whitespace-pre md:text-[13px]';

type TProps = {
  value: string;
  label: string;
  errorLine: number | null;
  onChange: (value: string) => void;
};

/** A textarea over a coloured copy of its own text, with line numbers. */
export default function CodeEditor({ value, label, errorLine, onChange }: TProps) {
  const lines = useMemo(() => value.split('\n').map(highlightLine), [value]);
  const colours = useRef<HTMLDivElement>(null);
  const numbers = useRef<HTMLDivElement>(null);

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const area = event.currentTarget;
    // `insertText` keeps the browser's own undo history, unlike setting the value.
    if (event.key === 'Tab' && !event.shiftKey) {
      event.preventDefault();
      document.execCommand('insertText', false, INDENT);
    } else if (event.key === 'Enter') {
      const before = area.value.slice(0, area.selectionStart);
      const indent = /^[ \t]*/.exec(before.slice(before.lastIndexOf('\n') + 1))![0];
      if (!indent) return;
      event.preventDefault();
      document.execCommand('insertText', false, `\n${indent}`);
    } else if (event.key === 'Escape') {
      // Tab indents, so Escape is the way out for keyboard users.
      area.blur();
    }
  }

  return (
    <div className="flex min-h-0 flex-1 bg-muted/30">
      <div
        ref={numbers}
        aria-hidden
        className={cn(TEXT, 'shrink-0 overflow-hidden border-r py-1.5 text-right select-none')}
      >
        {lines.map((_, index) => (
          <div
            key={index}
            className={cn(
              'min-w-8 px-1.5 text-muted-foreground/70',
              errorLine === index + 1 && 'bg-destructive/15 font-semibold text-destructive'
            )}
          >
            {index + 1}
          </div>
        ))}
        {/* Room to scroll past the textarea's horizontal scrollbar. */}
        <div className="h-8" />
      </div>
      <div className="relative min-w-0 flex-1">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <div ref={colours} className={cn(TEXT, 'w-max min-w-full py-1.5')}>
            {lines.map((tokens, index) => (
              <div
                key={index}
                className={cn('h-6 px-2', errorLine === index + 1 && 'bg-destructive/10')}
              >
                {tokens.map((token, position) => (
                  <span key={position} className={COLORS[token.kind]}>
                    {token.text}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <textarea
          aria-label={label}
          value={value}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          wrap="off"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          onScroll={(event) => {
            const { scrollTop, scrollLeft } = event.currentTarget;
            colours.current!.style.transform = `translate(${-scrollLeft}px, ${-scrollTop}px)`;
            numbers.current!.scrollTop = scrollTop;
          }}
          className={cn(
            TEXT,
            'absolute inset-0 size-full resize-none overflow-auto bg-transparent px-2 py-1.5 text-transparent caret-foreground outline-none selection:bg-primary/25'
          )}
        />
      </div>
    </div>
  );
}
