'use client';

import { Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { cn } from 'src/lib/utils';

const TAB_DRAG_TYPE = 'application/x-mermaid-tab';

type TProps = {
  id: string;
  name: string;
  isActive: boolean;
  onSelect: () => void;
  onRename: (name: string) => void;
  onClose: () => void;
  /** Another tab was dragged onto this one. */
  onDropTab: (id: string) => void;
};

export default function TabItem(props: TProps) {
  const { id, name, isActive, onSelect } = props;
  const { pages } = useMessages(mermaidMessages);
  const [draft, setDraft] = useState<string | null>(null);

  function finish(keep: boolean) {
    if (keep && draft !== null) props.onRename(draft);
    setDraft(null);
  }

  return (
    <div
      draggable={draft === null}
      onDragStart={(event) => event.dataTransfer.setData(TAB_DRAG_TYPE, id)}
      onDragOver={(event) => {
        if (event.dataTransfer.types.includes(TAB_DRAG_TYPE)) event.preventDefault();
      }}
      onDrop={(event) => {
        const dragged = event.dataTransfer.getData(TAB_DRAG_TYPE);
        if (dragged) props.onDropTab(dragged);
      }}
      className={cn(
        'flex h-7 shrink-0 items-center rounded-md border text-xs',
        isActive ? 'border-primary/50 bg-accent text-accent-foreground' : 'bg-card'
      )}
    >
      {draft === null ? (
        <button
          type="button"
          role="tab"
          aria-selected={isActive}
          title={pages.rename}
          onClick={onSelect}
          onDoubleClick={() => setDraft(name)}
          onKeyDown={(event) => event.key === 'F2' && setDraft(name)}
          className="max-w-48 truncate px-2.5 font-medium outline-none focus-visible:underline"
        >
          {name}
        </button>
      ) : (
        <input
          autoFocus
          aria-label={pages.rename}
          value={draft}
          size={Math.max(draft.length, 6)}
          onFocus={(event) => event.target.select()}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => finish(true)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') finish(true);
            else if (event.key === 'Escape') finish(false);
          }}
          className="mx-1 rounded bg-background px-1.5 text-foreground outline-none"
        />
      )}
      {isActive && draft === null && (
        <button
          type="button"
          aria-label={pages.rename}
          title={pages.rename}
          onClick={() => setDraft(name)}
          className="mr-0.5 rounded p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
        >
          <Pencil className="size-3" />
        </button>
      )}
      {isActive && (
        <button
          type="button"
          aria-label={pages.close(name)}
          title={pages.close(name)}
          onClick={props.onClose}
          className="mr-1 rounded p-0.5 hover:bg-background"
        >
          <X className="size-3" />
        </button>
      )}
    </div>
  );
}
