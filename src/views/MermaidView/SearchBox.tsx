'use client';

import { ChevronDown, ChevronUp, Search, X } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { Input } from 'src/components/shadcn/input';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TDiagramSearch } from './useDiagramSearch';

type TProps = { search: TDiagramSearch };

/** A button that opens into the search field of the drawing. */
export default function SearchBox({ search }: TProps) {
  const { search: text } = useMessages(mermaidMessages).diagram;
  const { input, isOpen, query, boxes, current } = search;

  if (!isOpen) {
    return (
      <div className="pointer-events-auto flex items-center rounded-lg border bg-popover shadow-sm">
        <Button
          size="sm"
          variant="ghost"
          className="h-7"
          aria-label={text.open}
          title={`${text.open} (⌘F / Ctrl+F)`}
          onClick={search.open}
        >
          <Search />
        </Button>
      </div>
    );
  }

  return (
    <div
      role="search"
      className="pointer-events-auto flex min-w-0 items-center rounded-lg border bg-popover pl-2 shadow-sm"
      onKeyDown={(event) => {
        if (event.key != 'Escape' || event.nativeEvent.isComposing) return;
        event.preventDefault();
        // The canvas would drop the selection as well.
        event.stopPropagation();
        search.close();
      }}
    >
      <Search size={14} className="shrink-0 text-muted-foreground" aria-hidden />
      <Input
        ref={input}
        autoFocus
        value={query}
        aria-label={text.open}
        placeholder={text.placeholder}
        onChange={(event) => search.search(event.target.value)}
        onKeyDown={(event) => {
          // Enter while composing belongs to the input method, as with Vietnamese Telex.
          if (event.key != 'Enter' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          search.go(event.shiftKey ? -1 : 1);
        }}
        className="h-7 w-44 border-0 bg-transparent px-2 focus-visible:ring-0"
      />
      <span
        role="status"
        className="px-1 text-xs whitespace-nowrap text-muted-foreground tabular-nums"
      >
        {query.trim() && (boxes.length ? `${current + 1}/${boxes.length}` : text.none)}
      </span>
      {[
        { name: text.previous, icon: <ChevronUp />, step: -1 as const },
        { name: text.next, icon: <ChevronDown />, step: 1 as const },
      ].map(({ name, icon, step }) => (
        <Button
          key={step}
          size="sm"
          variant="ghost"
          className="h-7 px-1.5"
          aria-label={name}
          title={name}
          disabled={!boxes.length}
          onClick={() => search.go(step)}
        >
          {icon}
        </Button>
      ))}
      <Button
        size="sm"
        variant="ghost"
        className="h-7 px-1.5"
        aria-label={text.close}
        title={text.close}
        onClick={search.close}
      >
        <X />
      </Button>
    </div>
  );
}
