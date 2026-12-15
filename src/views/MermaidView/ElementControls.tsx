'use client';

import { Plus, Spline } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { updateNode } from 'src/services/mermaid/flowchart.edit';
import { framesFor, moveInto, parentOf, updateFrame } from 'src/services/mermaid/flowchart.frames';
import { colorOf, setColor } from 'src/services/mermaid/flowchart.style';
import { TFlowchart, TFlowShape } from 'src/types/mermaid.type';
import BarSelect from './BarSelect';
import ColorSwatches from './ColorSwatches';

type TProps = {
  chart: TFlowchart;
  id: string;
  isFrame: boolean;
  onChange: (chart: TFlowchart) => void;
  onAdd: () => void;
  onConnect: () => void;
};

const DIRECTIONS = ['TB', 'LR', 'BT', 'RL'] as const;

/** Controls of a node or a frame. */
export default function ElementControls(props: TProps) {
  const { chart, id, isFrame, onChange } = props;
  const { panel, diagram } = useMessages(mermaidMessages);
  const node = chart.nodes.find((item) => item.id === id);
  const frame = chart.subgraphs.find((item) => item.id === id);
  const frames = framesFor(chart, id);

  return (
    <>
      {node && (
        <BarSelect
          label={panel.shape}
          value={node.shape}
          options={Object.entries(panel.shapes)}
          onChange={(shape) => onChange(updateNode(chart, id, { shape: shape as TFlowShape }))}
        />
      )}
      <ColorSwatches
        value={colorOf(chart, id)}
        onChange={(c) => onChange(setColor(chart, id, c))}
      />
      {(frames.length > 0 || parentOf(chart, id)) && (
        <BarSelect
          label={panel.frame}
          value={parentOf(chart, id) ?? ''}
          options={[['', panel.noFrame], ...frames.map((item) => [item.id, item.title] as const)]}
          // A move Mermaid cannot draw leaves the chart as it was.
          onChange={(target) => onChange(moveInto(chart, id, target || undefined) ?? chart)}
        />
      )}
      {frame && (
        <BarSelect
          label={panel.direction}
          value={frame.direction ?? ''}
          options={[
            ['', panel.autoDirection],
            ...DIRECTIONS.map((item) => [item, diagram.directions[item]] as const),
          ]}
          onChange={(direction) =>
            onChange(updateFrame(chart, id, { direction: direction || undefined }))
          }
        />
      )}
      <Button size="sm" onClick={props.onAdd}>
        <Plus /> {isFrame ? panel.addInside : panel.addNext}
      </Button>
      <Button size="sm" variant="outline" onClick={props.onConnect}>
        <Spline /> {panel.connect}
      </Button>
    </>
  );
}
