'use client';

import { Minus, Plus } from 'lucide-react';
import { ReactNode } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TFlowDirection } from 'src/types/mermaid.type';

const DIRECTIONS: TFlowDirection[] = ['TB', 'LR', 'BT', 'RL'];

type TProps = {
  /** Actions on the right. */
  children: ReactNode;
  /** Missing for diagrams that cannot be edited here. */
  direction?: TFlowDirection;
  scale: number;
  onDirection: (direction: TFlowDirection) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
};

export default function DiagramHeader(props: TProps) {
  const { diagram } = useMessages(mermaidMessages);

  return (
    <header className="flex min-h-9 shrink-0 flex-wrap items-center gap-1 border-b px-1.5 py-0.5">
      {props.direction && (
        <select
          aria-label={diagram.direction}
          value={props.direction}
          onChange={(event) => props.onDirection(event.target.value as TFlowDirection)}
          className="h-7 rounded-md border border-input bg-background px-2 text-xs"
        >
          {DIRECTIONS.map((direction) => (
            <option key={direction} value={direction}>
              {diagram.directions[direction]}
            </option>
          ))}
        </select>
      )}
      <div className="mr-auto flex items-center">
        <Button size="sm" variant="ghost" aria-label={diagram.zoomOut} onClick={props.onZoomOut}>
          <Minus />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="w-14 text-xs"
          title={diagram.fit}
          onClick={props.onFit}
        >
          {Math.round(props.scale * 100)}%
        </Button>
        <Button size="sm" variant="ghost" aria-label={diagram.zoomIn} onClick={props.onZoomIn}>
          <Plus />
        </Button>
      </div>
      {props.children}
    </header>
  );
}
