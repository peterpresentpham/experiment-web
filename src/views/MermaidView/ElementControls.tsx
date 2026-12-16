'use client';

import { Copy, Plus, Spline } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { updateNode } from 'src/services/mermaid/flowchart.edit';
import { framesFor, moveInto, parentOf } from 'src/services/mermaid/flowchart.frames';
import {
  borderOf,
  colorOf,
  isTransparent,
  setBorder,
  setColor,
  setTransparent,
  TBorder,
} from 'src/services/mermaid/flowchart.style';
import { TNudge } from 'src/services/mermaid/neighbor';
import { TFlowchart, TFlowShape } from 'src/types/mermaid.type';
import BarSelect from './BarSelect';
import ClearToggle from './ClearToggle';
import ColorSwatches from './ColorSwatches';
import FrameArrange from './FrameArrange';
import NudgeButtons from './NudgeButtons';
import GroupToggles from './GroupToggles';

type TProps = {
  chart: TFlowchart;
  id: string;
  isFrame: boolean;
  onChange: (chart: TFlowchart) => void;
  onAdd: () => void;
  onConnect: () => void;
  onDuplicate: () => void;
  onNudge: (direction: TNudge) => void;
};

/** Controls of a node or a frame. */
export default function ElementControls(props: TProps) {
  const { chart, id, isFrame, onChange } = props;
  const { panel } = useMessages(mermaidMessages);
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
      <ClearToggle
        isClear={isTransparent(chart, id)}
        onToggle={() => onChange(setTransparent(chart, id, !isTransparent(chart, id)))}
      />
      <BarSelect
        label={panel.border}
        value={borderOf(chart, id)}
        options={Object.entries(panel.borders)}
        onChange={(border) => onChange(setBorder(chart, id, border as TBorder))}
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
      {frame && <FrameArrange chart={chart} id={id} onChange={onChange} />}
      {node && <GroupToggles chart={chart} id={id} onChange={onChange} />}
      {node && <NudgeButtons onNudge={props.onNudge} />}
      <Button size="sm" onClick={props.onAdd}>
        <Plus /> {isFrame ? panel.addInside : panel.addNext}
      </Button>
      <Button size="sm" variant="outline" onClick={props.onConnect}>
        <Spline /> {panel.connect}
      </Button>
      <Button
        size="sm"
        variant="outline"
        aria-label={panel.duplicate}
        title={panel.duplicate}
        onClick={props.onDuplicate}
      >
        <Copy />
      </Button>
    </>
  );
}
