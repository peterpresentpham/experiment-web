'use client';

import { Box, ListOrdered, UserRound } from 'lucide-react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TSeqKind } from 'src/types/mermaid.type';

export const SEQ_DRAG_TYPE = 'application/x-mermaid-column';

type TProps = {
  autonumber: boolean;
  onAdd: (kind: TSeqKind) => void;
  onAutonumber: (isOn: boolean) => void;
};

const ITEM =
  'flex min-w-15 shrink-0 flex-col items-center gap-0.5 rounded-md border border-transparent py-1.5 text-[10px] leading-tight text-muted-foreground transition-colors outline-none hover:border-primary/40 hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring';

/** Columns to add, by click or by dragging them to their place, and step numbering. */
export default function SequencePalette({ autonumber, onAdd, onAutonumber }: TProps) {
  const { sequence: text } = useMessages(mermaidMessages);
  const items = [
    { kind: 'participant' as const, icon: <Box className="size-6 text-foreground" /> },
    { kind: 'actor' as const, icon: <UserRound className="size-6 text-foreground" /> },
  ];

  return (
    <div
      role="toolbar"
      aria-label={text.palette}
      className="flex shrink-0 gap-1 overflow-auto border-b p-0.5 md:w-16 md:flex-col md:border-r md:border-b-0"
    >
      {items.map(({ kind, icon }) => (
        <button
          key={kind}
          type="button"
          draggable
          aria-label={text.add(text.kinds[kind])}
          title={text.add(text.kinds[kind])}
          onDragStart={(event) => event.dataTransfer.setData(SEQ_DRAG_TYPE, kind)}
          onClick={() => onAdd(kind)}
          className={`${ITEM} cursor-grab active:cursor-grabbing`}
        >
          {icon}
          {text.kinds[kind]}
        </button>
      ))}
      <button
        type="button"
        aria-pressed={autonumber}
        title={text.autonumberHint}
        onClick={() => onAutonumber(!autonumber)}
        className={`${ITEM} ${autonumber ? 'border-primary/40 bg-accent text-accent-foreground' : ''}`}
      >
        <ListOrdered className="size-6 text-foreground" />
        {text.autonumber}
      </button>
    </div>
  );
}
