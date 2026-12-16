'use client';

import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { cn } from 'src/lib/utils';
import { TDragIntent } from 'src/services/mermaid/drag';
import { plainLabel } from 'src/services/mermaid/label-format';
import { TFlowchart } from 'src/types/mermaid.type';

type TProps = {
  chart: TFlowchart;
  line: { x1: number; y1: number; x2: number; y2: number };
  intent: TDragIntent | null;
};

/** The line being dragged, with a note saying what dropping here would do. */
export default function DragOverlay({ chart, line, intent }: TProps) {
  const { diagram } = useMessages(mermaidMessages);

  function nameOf(id: string) {
    const item =
      plainLabel(chart.nodes.find((node) => node.id === id)?.label ?? '') ||
      chart.subgraphs.find((frame) => frame.id === id)?.title;
    return item?.trim() || id;
  }

  function describe(current: TDragIntent) {
    if (current.kind === 'link') return diagram.drag.link(nameOf(current.to));
    if (current.kind === 'move') {
      return current.frame ? diagram.drag.moveIn(nameOf(current.frame)) : diagram.drag.moveOut;
    }
    if (current.kind === 'join') return diagram.drag.join(nameOf(current.group));
    if (current.kind === 'reorder') {
      const name = nameOf(current.sibling);
      return current.after ? diagram.drag.after(name) : diagram.drag.before(name);
    }
    return diagram.drag[current.kind];
  }

  return (
    <>
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
        <line {...line} strokeDasharray="6 4" className="stroke-primary stroke-2" />
        <circle cx={line.x2} cy={line.y2} r="5" className="fill-primary" />
      </svg>
      {intent && (
        <p
          role="status"
          style={{ left: line.x2 + 12, top: line.y2 + 12 }}
          className={cn(
            'pointer-events-none absolute z-20 max-w-60 rounded-md border bg-popover px-2 py-1 text-xs shadow-md',
            intent.kind === 'blocked' && 'border-destructive text-destructive'
          )}
        >
          {describe(intent)}
        </p>
      )}
    </>
  );
}
