'use client';

import { Minus, Plus, SquareDashed } from 'lucide-react';
import { ReactNode } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TFlowDirection } from 'src/types/mermaid.type';
import BarSelect from './BarSelect';
import ShortcutsDialog from './ShortcutsDialog';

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
  /** Missing when the diagram has no groups. */
  groupAreas?: boolean;
  onGroupAreas: (isOn: boolean) => void;
};

export default function DiagramHeader(props: TProps) {
  const { diagram } = useMessages(mermaidMessages);

  return (
    <header className="flex min-h-9 shrink-0 flex-wrap items-center gap-1 border-b px-1.5 py-0.5">
      {props.direction && (
        <BarSelect
          label={diagram.direction}
          value={props.direction}
          options={DIRECTIONS.map(
            (direction) => [direction, diagram.directions[direction]] as const
          )}
          onChange={(direction) => props.onDirection(direction as TFlowDirection)}
        />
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
      {props.groupAreas !== undefined && (
        <Button
          size="sm"
          variant={props.groupAreas ? 'secondary' : 'ghost'}
          aria-pressed={props.groupAreas}
          title={diagram.groupAreas.hint}
          onClick={() => props.onGroupAreas(!props.groupAreas)}
        >
          <SquareDashed /> {diagram.groupAreas.label}
        </Button>
      )}
      <ShortcutsDialog />
      {props.children}
    </header>
  );
}
