'use client';

import {
  ArrowDown,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  CornerDownLeft,
  Plus,
  Spline,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { ReactNode } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { SEQ_ARROWS } from 'src/services/mermaid/sequence.parse';
import {
  addNote,
  addReply,
  codeText,
  addSection,
  moveParticipant,
  moveStatement,
  removeParticipant,
  removeStatement,
  reverseMessage,
  SECTION_OF,
  setBlockKind,
  typedText,
  updateParticipant,
  updateStatement,
  wrapInBlock,
} from 'src/services/mermaid/sequence.edit';
import { TSeqBlockKind, TSeqKind, TSequence } from 'src/types/mermaid.type';
import BarSelect from '../BarSelect';
import LabelInput from '../LabelInput';
import type { TSeqSelection, TSequenceEditing } from './useSequenceEditing';

/** Blocks a step can be wrapped in; `rect` takes a colour instead of a text. */
const WRAPS: TSeqBlockKind[] = ['loop', 'alt', 'opt', 'par', 'critical', 'break'];
const KINDS: TSeqKind[] = ['participant', 'actor'];

type TProps = {
  sequence: TSequence;
  selection: TSeqSelection;
  editing: TSequenceEditing;
};

function IconButton(props: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <Button
      size="sm"
      variant="ghost"
      aria-label={props.label}
      title={props.label}
      onClick={props.onClick}
      className={props.danger ? 'text-destructive hover:text-destructive' : undefined}
    >
      {props.children}
    </Button>
  );
}

/** Tools for the selected column, step, note, block or branch. */
export default function SequenceBar({ sequence, selection, editing }: TProps) {
  const { sequence: text } = useMessages(mermaidMessages);
  const { commit, inputRef } = editing;
  const close = () => editing.setSelection(null);

  let content: ReactNode = null;
  if (selection.type == 'col') {
    const index = sequence.participants.findIndex(({ id }) => id == selection.id);
    const participant = sequence.participants[index];
    if (!participant) return null;
    content = (
      <>
        <LabelInput
          key={participant.id}
          ref={inputRef}
          label={text.columnName}
          value={typedText(participant.label)}
          onChange={(label) =>
            commit(
              updateParticipant(sequence, participant.id, {
                label: codeText(label) || participant.id,
              }),
              undefined,
              { isTyping: true }
            )
          }
          onDone={close}
        />
        <BarSelect
          label={text.kind}
          value={participant.kind}
          options={KINDS.map((kind) => [kind, text.kinds[kind]] as const)}
          onChange={(kind) =>
            commit(updateParticipant(sequence, participant.id, { kind: kind as TSeqKind }))
          }
        />
        <div className="flex">
          <IconButton
            label={text.moveLeft}
            onClick={() => commit(moveParticipant(sequence, participant.id, index - 1))}
          >
            <ArrowLeft />
          </IconButton>
          <IconButton
            label={text.moveRight}
            onClick={() => commit(moveParticipant(sequence, participant.id, index + 1))}
          >
            <ArrowRight />
          </IconButton>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={() => editing.setConnectingFrom(participant.id)}
        >
          <Spline /> {text.connect}
        </Button>
        <IconButton
          label={text.removeColumn}
          danger
          onClick={() => commit(removeParticipant(sequence, participant.id), null)}
        >
          <Trash2 />
        </IconButton>
      </>
    );
  } else {
    const { index } = selection;
    const statement = sequence.statements[index];
    if (!statement || statement.type == 'end' || statement.type == 'raw') return null;
    const field = (label: string, value: string, key: string) => (
      <LabelInput
        key={`${key}-${index}`}
        ref={inputRef}
        label={label}
        value={value}
        onChange={(next) =>
          commit(updateStatement(sequence, index, { text: codeText(next) }), undefined, {
            isTyping: true,
          })
        }
        onDone={close}
      />
    );
    const move = (direction: 1 | -1) => {
      const moved = moveStatement(sequence, index, direction);
      if (moved) commit(moved.sequence, { type: 'step', index: moved.index });
    };
    const upDown = (
      <div className="flex">
        <IconButton label={text.up} onClick={() => move(-1)}>
          <ArrowUp />
        </IconButton>
        <IconButton label={text.down} onClick={() => move(1)}>
          <ArrowDown />
        </IconButton>
      </div>
    );
    const remove = (label = text.remove) => (
      <IconButton
        label={label}
        danger
        onClick={() => commit(removeStatement(sequence, index), null)}
      >
        <Trash2 />
      </IconButton>
    );

    if (statement.type == 'message') {
      content = (
        <>
          {field(text.stepText, typedText(statement.text), 'message')}
          <BarSelect
            label={text.arrow}
            value={statement.arrow}
            options={SEQ_ARROWS.map((arrow) => [arrow, text.arrows[arrow]] as const)}
            onChange={(arrow) => commit(updateStatement(sequence, index, { arrow }))}
          />
          <IconButton label={text.reverse} onClick={() => commit(reverseMessage(sequence, index))}>
            <ArrowLeftRight />
          </IconButton>
          {upDown}
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const reply = addReply(sequence, index, text.replyText);
              if (reply)
                commit(reply.sequence, { type: 'step', index: reply.index }, { focus: true });
            }}
          >
            <CornerDownLeft /> {text.reply}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const note = addNote(sequence, index, [statement.from, statement.to], text.newNote);
              commit(note.sequence, { type: 'step', index: note.index }, { focus: true });
            }}
          >
            <StickyNote /> {text.note}
          </Button>
          <BarSelect
            label={text.wrap}
            value=""
            options={[['', text.wrap], ...WRAPS.map((kind) => [kind, text.blocks[kind]] as const)]}
            onChange={(kind) => {
              if (!kind) return;
              const wrapped = wrapInBlock(sequence, index, index, kind as TSeqBlockKind, '');
              commit(wrapped.sequence, { type: 'step', index: wrapped.index }, { focus: true });
            }}
          />
          {remove()}
        </>
      );
    } else if (statement.type == 'note') {
      content = (
        <>
          {field(text.noteText, typedText(statement.text), 'note')}
          {upDown}
          {remove()}
        </>
      );
    } else if (statement.type == 'block') {
      const kinds = statement.kind == 'rect' ? ['rect' as const] : WRAPS;
      content = (
        <>
          <BarSelect
            label={text.blockKind}
            value={statement.kind}
            options={kinds.map((kind) => [kind, text.blocks[kind]] as const)}
            onChange={(kind) => commit(setBlockKind(sequence, index, kind as TSeqBlockKind))}
          />
          {field(text.blockText, typedText(statement.text), 'block')}
          {SECTION_OF[statement.kind] && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const added = addSection(sequence, index, text.newSection);
                if (added)
                  commit(added.sequence, { type: 'step', index: added.index }, { focus: true });
              }}
            >
              <Plus /> {text.addSection}
            </Button>
          )}
          {remove(text.removeBlock)}
        </>
      );
    } else {
      content = (
        <>
          {field(text.sectionText, typedText(statement.text), 'section')}
          {remove()}
        </>
      );
    }
  }

  return (
    <div
      role="toolbar"
      aria-label={text.palette}
      className="absolute inset-x-1 bottom-1 z-10 mx-auto flex max-h-1/2 w-fit max-w-[calc(100%-0.5rem)] flex-wrap items-center justify-center gap-1.5 overflow-auto rounded-xl border bg-popover p-1.5 shadow-lg"
    >
      {content}
      <IconButton label={text.close} onClick={close}>
        <X />
      </IconButton>
    </div>
  );
}
