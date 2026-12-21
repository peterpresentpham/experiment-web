'use client';

import { SquareDashed } from 'lucide-react';
import { ReactNode } from 'react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TFlowShape } from 'src/types/mermaid.type';
import FlowShape from './FlowShape';

export const SHAPE_DRAG_TYPE = 'application/x-mermaid-shape';

/** What the palette drops: a shape, or a frame to group shapes in. */
export type TPaletteItem = TFlowShape | 'frame';

// The shapes used most often come first; the rest are reached by scrolling.
const SHAPES: TFlowShape[] = [
  'rect',
  'stadium',
  'diamond',
  'cylinder',
  'leanRight',
  'round',
  'circle',
  'hexagon',
  'subroutine',
  'doublecircle',
  'asymmetric',
  'leanLeft',
  'trapezoid',
  'trapezoidAlt',
];

type TItemProps = {
  item: TPaletteItem;
  name: string;
  label: string;
  children: ReactNode;
  onAdd: (item: TPaletteItem) => void;
};

function PaletteItem({ item, name, label, children, onAdd }: TItemProps) {
  return (
    <button
      type="button"
      draggable
      aria-label={label}
      title={label}
      onDragStart={(event) => event.dataTransfer.setData(SHAPE_DRAG_TYPE, item)}
      onClick={() => onAdd(item)}
      className="flex min-w-15 shrink-0 cursor-grab flex-col items-center gap-0.5 rounded-md border border-transparent py-1.5 text-[10px] leading-tight text-muted-foreground transition-colors outline-none hover:border-primary/40 hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
    >
      {children}
      {name}
    </button>
  );
}

type TProps = {
  onAdd: (item: TPaletteItem) => void;
  /** Items placed before the shapes. */
  children?: ReactNode;
};

export default function ShapePalette({ onAdd, children }: TProps) {
  const { palette } = useMessages(mermaidMessages);

  return (
    <div
      role="toolbar"
      aria-label={palette.label}
      className="flex shrink-0 gap-1 overflow-auto border-b p-0.5 md:w-16 md:flex-col md:border-r md:border-b-0"
    >
      <PaletteItem
        item="frame"
        name={palette.frame}
        label={palette.add(palette.frame)}
        onAdd={onAdd}
      >
        <SquareDashed className="size-6 text-foreground" />
      </PaletteItem>
      {children}
      {SHAPES.map((shape) => (
        <PaletteItem
          key={shape}
          item={shape}
          name={palette.names[shape]}
          label={palette.add(palette.names[shape])}
          onAdd={onAdd}
        >
          <FlowShape
            shape={shape}
            width={shape === 'circle' || shape === 'doublecircle' ? 24 : 34}
            height={24}
          />
        </PaletteItem>
      ))}
    </div>
  );
}
