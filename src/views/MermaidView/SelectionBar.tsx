'use client';

import { Trash2, X } from 'lucide-react';
import { RefObject } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { reverseEdge, updateEdge, updateNode } from 'src/services/mermaid/flowchart.edit';
import { updateFrame } from 'src/services/mermaid/flowchart.frames';
import { TNudge } from 'src/services/mermaid/neighbor';
import { TFlowchart } from 'src/types/mermaid.type';
import EdgeControls from './EdgeControls';
import RichLabel from './RichLabel';
import ElementControls from './ElementControls';
import LabelInput from './LabelInput';
import type { TSelection } from './useDiagramEditing';

type TProps = {
  chart: TFlowchart;
  selection: Exclude<TSelection, { type: 'many' }>;
  inputRef: RefObject<HTMLElement | null>;
  onChange: (chart: TFlowchart, selection: TSelection | null) => void;
  /** Adds a node after the selected one, or inside the selected frame. */
  onAdd: () => void;
  onConnect: (from: string) => void;
  onDuplicate: () => void;
  onNudge: (direction: TNudge) => void;
  onRemove: () => void;
  onClose: () => void;
};

export default function SelectionBar(props: TProps) {
  const { chart, selection, inputRef, onChange, onClose } = props;
  const { panel } = useMessages(mermaidMessages);
  const node = selection.type === 'node' && chart.nodes.find(({ id }) => id === selection.id);
  const frame = selection.type === 'frame' && chart.subgraphs.find(({ id }) => id === selection.id);
  const edge = selection.type === 'edge' && chart.edges[selection.index];
  if (!node && !frame && !edge) return null;

  const key = selection.type === 'edge' ? `edge-${selection.index}` : selection.id;
  const change = (next: TFlowchart) => onChange(next, selection);

  function changeText(text: string) {
    if (node) change(updateNode(chart, node.id, { label: text }));
    else if (frame) change(updateFrame(chart, frame.id, { title: text }));
    else if (selection.type === 'edge') change(updateEdge(chart, selection.index, { label: text }));
  }

  const value = node ? node.label : frame ? frame.title : edge ? edge.label : '';
  const placeholder = node ? panel.label : frame ? panel.frameTitle : panel.edgeLabel;
  const removeLabel = frame ? panel.removeFrame : panel.remove;

  return (
    <div className="absolute inset-x-1 bottom-1 z-10 mx-auto flex max-h-1/2 w-fit max-w-[calc(100%-0.5rem)] flex-wrap items-center justify-center gap-1.5 overflow-auto rounded-xl border bg-popover p-1.5 shadow-lg">
      {node ? (
        <RichLabel
          key={key}
          ref={inputRef}
          label={placeholder}
          value={value}
          onChange={changeText}
          onDone={onClose}
          hasToolbar
        />
      ) : (
        !(edge && edge.line === 'invisible') && (
          <LabelInput
            key={key}
            ref={inputRef}
            label={placeholder}
            value={value}
            onChange={changeText}
            onDone={onClose}
          />
        )
      )}
      {selection.type === 'edge' ? (
        <EdgeControls
          chart={chart}
          index={selection.index}
          onChange={change}
          onReverse={() => {
            const next = reverseEdge(chart, selection.index);
            onChange(next.chart, { type: 'edge', index: next.index });
          }}
        />
      ) : (
        <ElementControls
          chart={chart}
          id={selection.id}
          isFrame={selection.type === 'frame'}
          onChange={change}
          onAdd={props.onAdd}
          onConnect={() => props.onConnect(selection.id)}
          onDuplicate={props.onDuplicate}
          onNudge={props.onNudge}
        />
      )}
      <Button
        size="sm"
        variant="ghost"
        aria-label={removeLabel}
        title={removeLabel}
        className="text-destructive hover:text-destructive"
        onClick={props.onRemove}
      >
        <Trash2 />
      </Button>
      <Button size="sm" variant="ghost" aria-label={panel.close} onClick={onClose}>
        <X />
      </Button>
    </div>
  );
}
