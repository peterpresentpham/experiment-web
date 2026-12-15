'use client';

import { ArrowLeftRight, Minus, MoveHorizontal, Plus } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { reverseEdge, updateEdge } from 'src/services/mermaid/flowchart.edit';
import { TFlowchart, TFlowEdge, TFlowLine, TFlowTip } from 'src/types/mermaid.type';
import BarSelect from './BarSelect';

const MAX_LENGTH = 4;

type TProps = {
  chart: TFlowchart;
  index: number;
  onChange: (chart: TFlowchart) => void;
};

export default function EdgeControls({ chart, index, onChange }: TProps) {
  const { panel } = useMessages(mermaidMessages);
  const edge = chart.edges[index];
  const isHidden = edge.line === 'invisible';
  const isTwoWay = edge.tail !== 'none';

  const patch = (change: Partial<TFlowEdge>) => onChange(updateEdge(chart, index, change));

  return (
    <>
      <BarSelect
        label={panel.line}
        value={edge.line}
        options={Object.entries(panel.lines)}
        onChange={(line) =>
          // A hidden link has no tips to write.
          patch({
            line: line as TFlowLine,
            ...(line === 'invisible' && { head: 'none', tail: 'none', label: '' }),
          })
        }
      />
      {!isHidden && (
        <>
          <BarSelect
            label={panel.tip}
            value={edge.head}
            options={Object.entries(panel.tips)}
            // Mermaid only draws two tips when both are the same.
            onChange={(tip) => {
              const head = tip as TFlowTip;
              patch({ head, tail: isTwoWay ? head : 'none' });
            }}
          />
          <Button
            size="sm"
            variant={isTwoWay ? 'secondary' : 'outline'}
            aria-pressed={isTwoWay}
            onClick={() => {
              const head = edge.head === 'none' ? 'arrow' : edge.head;
              patch({ head, tail: isTwoWay ? 'none' : head });
            }}
          >
            <MoveHorizontal /> {panel.twoWay}
          </Button>
        </>
      )}
      <div className="flex">
        <Button
          size="sm"
          variant="ghost"
          aria-label={panel.shorter}
          title={panel.shorter}
          disabled={edge.length <= 1}
          onClick={() => patch({ length: edge.length - 1 })}
        >
          <Minus />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          aria-label={panel.longer}
          title={panel.longer}
          disabled={edge.length >= MAX_LENGTH}
          onClick={() => patch({ length: edge.length + 1 })}
        >
          <Plus />
        </Button>
      </div>
      <Button size="sm" variant="outline" onClick={() => onChange(reverseEdge(chart, index))}>
        <ArrowLeftRight /> {panel.reverse}
      </Button>
    </>
  );
}
