import type { TSeqDrag } from './useSequencePointer';

/** What a drag on a sequence diagram will do: the new step, or where the column or step goes. */
export default function SequenceDrag({ drag }: { drag: TSeqDrag }) {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
    >
      <defs>
        <marker
          id="seq-drag-head"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" className="fill-primary" />
        </marker>
      </defs>
      {drag.kind == 'step' && (
        <line
          x1={drag.x1}
          y1={drag.y1}
          x2={drag.x2}
          y2={drag.y2}
          markerEnd="url(#seq-drag-head)"
          className="stroke-primary"
          strokeWidth={2}
          strokeDasharray="6 4"
        />
      )}
      {drag.kind == 'column' && (
        <line
          x1={drag.x}
          y1={drag.top}
          x2={drag.x}
          y2={drag.bottom}
          className="stroke-primary"
          strokeWidth={3}
        />
      )}
      {drag.kind == 'move' && (
        <line
          x1={drag.left}
          y1={drag.y}
          x2={drag.right}
          y2={drag.y}
          className="stroke-primary"
          strokeWidth={3}
        />
      )}
    </svg>
  );
}
