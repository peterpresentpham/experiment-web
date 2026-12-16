'use client';

import { Columns2, Rows2 } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import {
  arrangeFrame,
  arrangementOf,
  canArrange,
  TArrangement,
} from 'src/services/mermaid/flowchart.arrange';
import { TFlowchart } from 'src/types/mermaid.type';

type TProps = {
  chart: TFlowchart;
  id: string;
  onChange: (chart: TFlowchart) => void;
};

const OPTIONS = [
  ['row', Columns2],
  ['column', Rows2],
] as const satisfies [TArrangement, unknown][];

/** Lays the content of a frame out as a row or a column, whatever direction that takes. */
export default function FrameArrange({ chart, id, onChange }: TProps) {
  const { panel } = useMessages(mermaidMessages);
  const current = arrangementOf(chart, id);
  const isAvailable = canArrange(chart, id);

  return (
    // The title is on the wrapper: a disabled button shows none.
    <div className="flex gap-1" title={isAvailable ? undefined : panel.arrangeBlocked}>
      {OPTIONS.map(([option, Icon]) => (
        <Button
          key={option}
          size="sm"
          variant={isAvailable && current === option ? 'secondary' : 'outline'}
          aria-pressed={current === option}
          disabled={!isAvailable}
          onClick={() => onChange(arrangeFrame(chart, id, option))}
        >
          <Icon /> {panel.arrangements[option]}
        </Button>
      ))}
    </div>
  );
}
