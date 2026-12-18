'use client';

import { KeyboardEvent, useRef, useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import usePanZoom from 'src/hooks/usePanZoom';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { svgSize } from 'src/services/mermaid/export';
import {
  addParticipant,
  codeText,
  moveStatement,
  removeParticipant,
  removeStatement,
  typedText,
  updateParticipant,
  updateStatement,
} from 'src/services/mermaid/sequence.edit';
import { columnSlotAt } from 'src/services/mermaid/sequence-dom';
import { TSeqKind, TSeqParseResult } from 'src/types/mermaid.type';
import SearchMarks from '../SearchMarks';
import useDiagramSearch from '../useDiagramSearch';
import ZoomControls from '../ZoomControls';
import SequenceBar from './SequenceBar';
import SequenceInline, { TSeqInlineEdit } from './SequenceInline';
import SequencePalette, { SEQ_DRAG_TYPE } from './SequencePalette';
import SequenceDrag from './SequenceDrag';
import useSequenceDrawing from './useSequenceDrawing';
import useSequenceEditing, { TSeqSelection } from './useSequenceEditing';
import useSequencePointer, { targetOf } from './useSequencePointer';

const ZOOM_STEP = 1.25;
const MIN_INLINE_WIDTH = 160;

type TProps = {
  parsed: TSeqParseResult;
  svg: string;
  /** Whether `svg` draws the current code. Editing waits until it does. */
  isCurrent: boolean;
  error: string | null;
};

/** The drawing of a sequence diagram, with tools to change it without writing code. */
export default function SequencePanel({ parsed, svg, isCurrent, error }: TProps) {
  const text = useMessages(mermaidMessages);
  const { sequence: words } = text;
  const sequence = parsed.ok ? parsed.sequence : null;
  const editing = useSequenceEditing(sequence);
  const { selection } = editing;

  const container = useRef<HTMLDivElement>(null);
  const { view, zoomAt, panTo, reveal, fit } = usePanZoom(container, svgSize(svg), 'sequence');
  const { hostRef, layoutRef } = useSequenceDrawing({ svg, isCurrent, sequence, selection });
  const search = useDiagramSearch({ host: hostRef, svg, reveal });
  const pointer = useSequencePointer({
    container,
    sequence,
    layout: layoutRef,
    view,
    panTo,
    editing,
    newStepText: words.newStep,
  });
  const [inline, setInline] = useState<(TSeqInlineEdit & { target: TSeqSelection }) | null>(null);
  const [dropActive, setDropActive] = useState(false);

  function addColumn(kind: TSeqKind, at?: number) {
    if (!sequence) return;
    const added = addParticipant(sequence, kind, words.newColumn[kind], at);
    editing.commit(added.sequence, { type: 'col', id: added.id }, { focus: true });
  }

  function textOf(target: TSeqSelection) {
    if (!sequence) return null;
    if (target.type == 'col') {
      const participant = sequence.participants.find(({ id }) => id == target.id);
      return participant ? typedText(participant.label) : null;
    }
    const statement = sequence.statements[target.index];
    return statement && 'text' in statement && statement.type != 'raw'
      ? typedText(statement.text)
      : null;
  }

  function openInline(element: Element) {
    const target = targetOf(element);
    if (!target || !container.current) return;
    const selected: TSeqSelection = target.type == 'life' ? { type: 'col', id: target.id } : target;
    const value = textOf(selected);
    if (value === null) return;
    const shown =
      selected.type == 'col'
        ? container.current.querySelector(`[data-seq-col="${CSS.escape(selected.id)}"]`)
        : container.current.querySelector(`[data-seq-step="${selected.index}"]`);
    if (!shown) return;
    const origin = container.current.getBoundingClientRect();
    const rect = shown.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, MIN_INLINE_WIDTH), origin.width - 16);
    editing.setSelection(null);
    setInline({
      target: selected,
      text: value,
      box: {
        x: Math.min(
          Math.max(rect.x - origin.x + rect.width / 2, width / 2 + 8),
          origin.width - width / 2 - 8
        ),
        y: rect.y - origin.y + rect.height / 2,
        width,
      },
    });
  }

  function closeInline(value: string | null) {
    const edit = inline;
    setInline(null);
    container.current?.focus({ preventScroll: true });
    if (!edit || !sequence || value === null || value.trim() === edit.text.trim()) return;
    const { target } = edit;
    if (target.type == 'col') {
      const label = codeText(value) || target.id;
      editing.commit(updateParticipant(sequence, target.id, { label }), target);
    } else {
      editing.commit(updateStatement(sequence, target.index, { text: codeText(value) }), target);
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (
      (event.target as HTMLElement).closest(
        'input, textarea, [contenteditable], [role="toolbar"], [role="listbox"]'
      )
    )
      return;
    if (event.key == 'Escape') {
      editing.setConnectingFrom(null);
      editing.setSelection(null);
      return;
    }
    if (!sequence || !selection) return;
    if (event.key == 'Delete' || event.key == 'Backspace') {
      event.preventDefault();
      editing.commit(
        selection.type == 'col'
          ? removeParticipant(sequence, selection.id)
          : removeStatement(sequence, selection.index),
        null
      );
    } else if (event.key == 'Enter') {
      event.preventDefault();
      editing.inputRef.current?.focus();
    } else if ((event.key == 'ArrowUp' || event.key == 'ArrowDown') && selection.type == 'step') {
      const type = sequence.statements[selection.index]?.type;
      if (type != 'message' && type != 'note') return;
      event.preventDefault();
      const moved = moveStatement(sequence, selection.index, event.key == 'ArrowUp' ? -1 : 1);
      if (moved) editing.commit(moved.sequence, { type: 'step', index: moved.index });
    }
  }

  const isEmpty = sequence?.participants.length === 0;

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
          {words.unsupported(parsed.line, parsed.text)}
        </p>
      )}

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {sequence && (
          <SequencePalette
            autonumber={sequence.autonumber}
            onAdd={(kind) => addColumn(kind)}
            onAutonumber={(autonumber) => editing.commit({ ...sequence, autonumber })}
          />
        )}
        <div
          ref={container}
          tabIndex={-1}
          onKeyDown={onKeyDown}
          onPointerDown={pointer.onPointerDown}
          onPointerMove={pointer.onPointerMove}
          onPointerUp={pointer.onPointerUp}
          onPointerCancel={pointer.onPointerCancel}
          onDoubleClick={(event) => {
            // The canvas captures the pointer, so the event's target is not what was clicked.
            const element = document.elementFromPoint(event.clientX, event.clientY);
            if (element) openInline(element);
          }}
          onDragOver={(event) => {
            if (!sequence || !event.dataTransfer.types.includes(SEQ_DRAG_TYPE)) return;
            event.preventDefault();
            setDropActive(true);
          }}
          onDragLeave={() => setDropActive(false)}
          onDrop={(event) => {
            setDropActive(false);
            const kind = event.dataTransfer.getData(SEQ_DRAG_TYPE) as TSeqKind;
            if (!kind) return;
            event.preventDefault();
            const root = container.current?.querySelector('svg');
            const layout = layoutRef.current;
            const point = root?.getScreenCTM()
              ? new DOMPoint(event.clientX, event.clientY).matrixTransform(
                  root.getScreenCTM()!.inverse()
                )
              : null;
            addColumn(kind, layout && point ? columnSlotAt(layout, point.x) : undefined);
          }}
          className="mermaid-canvas relative min-h-0 flex-1 overflow-hidden bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[20px_20px] outline-none"
        >
          <div
            data-surface
            className="absolute inset-0 cursor-grab touch-none select-none active:cursor-grabbing"
          >
            <div
              ref={hostRef}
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
          {sequence && !selection && !editing.connectingFrom && (
            <p className="pointer-events-none absolute bottom-1 left-2 hidden text-[11px] text-muted-foreground md:block">
              {words.hint}
            </p>
          )}
          {isEmpty && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted-foreground">
              {words.empty}
            </p>
          )}
          {dropActive && (
            <div className="pointer-events-none absolute inset-1 rounded-lg border-2 border-dashed border-primary/60" />
          )}
          {pointer.drag && <SequenceDrag drag={pointer.drag} />}
          {editing.connectingFrom && (
            <div className="absolute inset-x-0 top-2 mx-auto flex w-fit items-center gap-2 rounded-full border bg-popover py-1 pr-1 pl-3 text-xs shadow-md">
              {words.connecting}
              <Button size="sm" variant="ghost" onClick={() => editing.setConnectingFrom(null)}>
                {text.diagram.cancel}
              </Button>
            </div>
          )}
          {inline && <SequenceInline edit={inline} onClose={closeInline} />}
          {sequence && selection && !editing.connectingFrom && (
            <SequenceBar sequence={sequence} selection={selection} editing={editing} />
          )}
        </div>
      </div>
    </section>
  );
}
