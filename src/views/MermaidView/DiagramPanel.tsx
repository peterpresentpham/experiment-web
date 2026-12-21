'use client';

import { useRef, useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import usePanZoom from 'src/hooks/usePanZoom';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { svgSize } from 'src/services/mermaid/export';
import { isTransparent } from 'src/services/mermaid/flowchart.style';
import { renameNode } from 'src/services/mermaid/shared-nodes';
import { TFlowParseResult } from 'src/types/mermaid.type';
import DragOverlay from './DragOverlay';
import InlineLabel from './InlineLabel';
import ComponentLibrary from './ComponentLibrary';
import ManyBar from './ManyBar';
import NodeNotes from './NodeNotes';
import SelectionBar from './SelectionBar';
import ShapePalette, { SHAPE_DRAG_TYPE } from './ShapePalette';
import SearchMarks from './SearchMarks';
import useDiagramSearch from './useDiagramSearch';
import ZoomControls from './ZoomControls';
import useAnnotatedSvg from './useAnnotatedSvg';
import useDiagramCommands from './useDiagramCommands';
import useInlineEdit from './useInlineEdit';
import useNudge from './useNudge';
import useDiagramEditing from './useDiagramEditing';
import useDiagramPointer from './useDiagramPointer';

const ZOOM_STEP = 1.25;

type TProps = {
  code: string;
  parsed: TFlowParseResult;
  svg: string;
  /** Whether `svg` draws the current code. Editing waits until it does. */
  isCurrent: boolean;
  error: string | null;
};

export default function DiagramPanel({ code, parsed, svg, isCurrent, error }: TProps) {
  const text = useMessages(mermaidMessages);
  const chart = parsed.ok ? parsed.chart : null;
  const editing = useDiagramEditing(chart);
  const { selection } = editing;

  const container = useRef<HTMLDivElement>(null);
  const size = svgSize(svg);
  // Changes with the diagram type, the direction and a diagram started over.
  const layoutKey = chart
    ? `${chart.direction}:${chart.nodes.length === 0}`
    : code.trimStart().split('\n')[0];
  const { view, zoomAt, panTo, reveal, fit } = usePanZoom(container, size, layoutKey);
  const pointer = useDiagramPointer({ container, chart, view, panTo, editing });
  const [dropActive, setDropActive] = useState(false);

  const drawing = useAnnotatedSvg({ svg, isCurrent, chart, selection });
  const search = useDiagramSearch({ host: drawing, svg, reveal });
  const nudge = useNudge({ container, chart, isCurrent, editing });
  const inline = useInlineEdit(container, chart, editing);
  const commands = useDiagramCommands(editing, nudge, inline.open);

  const selectedNode =
    selection?.type === 'node' ? chart?.nodes.find(({ id }) => id === selection.id) : undefined;
  const isEmpty = chart?.nodes.length === 0;
  const isCodeOnly = !parsed.ok && parsed.reason === 'notFlowchart';
  const hint = chart ? text.diagram.hint : isCodeOnly ? text.diagram.codeOnly : '';

  return (
    <section
      aria-label={text.diagram.title}
      className="flex h-[75dvh] min-h-0 min-w-0 flex-col overflow-hidden rounded-md border bg-card lg:h-auto"
    >
      {error && (
        <div role="alert" className="max-h-32 overflow-auto border-b bg-destructive/10 px-3 py-2">
          <p className="text-sm font-medium text-destructive">{text.diagram.error}</p>
          <pre className="text-xs whitespace-pre-wrap text-muted-foreground">{error}</pre>
        </div>
      )}
      {!parsed.ok && parsed.reason === 'unsupported' && !error && (
        <p className="border-b bg-warning/15 px-3 py-2 text-xs">
          {text.diagram.unsupported(parsed.line, parsed.text)}
        </p>
      )}

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {chart && (
          <ShapePalette onAdd={commands.onPaletteClick}>
            <ComponentLibrary chart={chart} onAdd={commands.onReuse} />
          </ShapePalette>
        )}
        <div
          ref={container}
          tabIndex={-1}
          onKeyDown={chart ? commands.onKeyDown : undefined}
          onPointerDown={pointer.onPointerDown}
          onPointerMove={pointer.onPointerMove}
          onPointerUp={pointer.onPointerUp}
          onPointerCancel={pointer.onPointerCancel}
          onDoubleClick={(event) => {
            // The canvas captures the pointer, so the event's target is not what was clicked.
            const element = document.elementFromPoint(event.clientX, event.clientY);
            if (element) commands.onDoubleClick(element);
          }}
          onDragOver={(event) => {
            if (!chart || !event.dataTransfer.types.includes(SHAPE_DRAG_TYPE)) return;
            event.preventDefault();
            setDropActive(true);
          }}
          onDragLeave={() => setDropActive(false)}
          onDrop={(event) => {
            setDropActive(false);
            commands.onDrop(event);
          }}
          className="mermaid-canvas relative min-h-0 flex-1 overflow-hidden bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[20px_20px] outline-none"
        >
          <div
            data-surface
            className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
          >
            <div
              ref={drawing}
              className="absolute top-0 left-0 origin-top-left"
              style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
            />
            <SearchMarks view={view} search={search} />
          </div>
          <ZoomControls
            search={search}
            scale={view.scale}
            onZoomIn={() => zoomAt(ZOOM_STEP)}
            onZoomOut={() => zoomAt(1 / ZOOM_STEP)}
            onFit={fit}
          />
          {!svg && !error && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
              {text.diagram.loading}
            </p>
          )}
          {hint && !selection && !editing.connectingFrom && (
            <p className="pointer-events-none absolute bottom-1 left-2 hidden text-[11px] text-muted-foreground md:block">
              {hint}
            </p>
          )}
          {isEmpty && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted-foreground">
              {text.diagram.empty}
            </p>
          )}
          {dropActive && (
            <div className="pointer-events-none absolute inset-1 rounded-lg border-2 border-dashed border-primary/60" />
          )}
          {chart && pointer.drag && <DragOverlay chart={chart} {...pointer.drag} />}
          {editing.connectingFrom && (
            <div className="absolute inset-x-0 top-2 mx-auto flex w-fit items-center gap-2 rounded-full border bg-popover py-1 pr-1 pl-3 text-xs shadow-md">
              {text.diagram.connecting}
              <Button size="sm" variant="ghost" onClick={() => editing.setConnectingFrom(null)}>
                {text.diagram.cancel}
              </Button>
            </div>
          )}
          {inline.edit && <InlineLabel edit={inline.edit} onClose={inline.close} />}
          {pointer.marquee && (
            <div
              aria-hidden
              className="pointer-events-none absolute z-10 rounded border border-primary bg-primary/10"
              style={{
                left: pointer.marquee.left,
                top: pointer.marquee.top,
                width: pointer.marquee.right - pointer.marquee.left,
                height: pointer.marquee.bottom - pointer.marquee.top,
              }}
            />
          )}
          {selection?.type === 'many' && (
            <ManyBar
              count={selection.ids.length}
              isClear={!!chart && selection.ids.every((id) => isTransparent(chart, id))}
              onClear={() => editing.clearMany(selection.ids)}
              onFrame={() => editing.frameMany(selection.ids)}
              onGroup={() => editing.groupMany(selection.ids)}
              onDuplicate={editing.duplicate}
              onNudge={nudge}
              onRemove={editing.remove}
              onClose={() => editing.setSelection(null)}
            />
          )}
          {selectedNode && !editing.connectingFrom && (
            <NodeNotes
              key={selectedNode.id}
              node={selectedNode}
              onShare={(id) =>
                chart &&
                editing.commit(renameNode(chart, selectedNode.id, id), { type: 'node', id })
              }
            />
          )}
          {chart && selection && selection.type !== 'many' && !editing.connectingFrom && (
            <SelectionBar
              chart={chart}
              selection={selection}
              inputRef={editing.inputRef}
              onChange={editing.commit}
              onAdd={commands.addFromSelection}
              onConnect={editing.setConnectingFrom}
              onDuplicate={editing.duplicate}
              onNudge={nudge}
              onRemove={editing.remove}
              onClose={() => editing.setSelection(null)}
            />
          )}
        </div>
      </div>
    </section>
  );
}
