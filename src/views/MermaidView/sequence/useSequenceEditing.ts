'use client';

import { useEffect, useRef, useState } from 'react';
import { serializeSequence } from 'src/services/mermaid/sequence.serialize';
import { useMermaidStore } from 'src/states/mermaid.state';
import { TSequence } from 'src/types/mermaid.type';

/** A column by its id, or a statement (step, note, block or branch) by its index in the code. */
export type TSeqSelection = { type: 'col'; id: string } | { type: 'step'; index: number };

/** Selection and changes of a sequence diagram; every change goes through the code. */
export default function useSequenceEditing(sequence: TSequence | null) {
  const setCode = useMermaidStore((state) => state.fn.setCode);
  const [selected, setSelection] = useState<TSeqSelection | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const inputRef = useRef<HTMLElement>(null);
  // Set by a change that creates something: its text field takes the focus once it shows.
  const focusNext = useRef(false);

  // A selection that the code no longer has, after undo or typing, is dropped.
  const selection =
    selected && sequence
      ? selected.type == 'col'
        ? sequence.participants.some((participant) => participant.id == selected.id)
          ? selected
          : null
        : selected.index < sequence.statements.length &&
            sequence.statements[selected.index].type != 'end'
          ? selected
          : null
      : null;

  useEffect(() => {
    if (!focusNext.current || !selection) return;
    focusNext.current = false;
    const field = inputRef.current;
    field?.focus();
    if (field instanceof HTMLTextAreaElement) field.select();
  }, [selection]);

  /**
   * Writes `next` into the code and selects `selected`; `undefined` keeps the selection. Typing
   * merges into one undo step.
   */
  function commit(
    next: TSequence,
    nextSelection?: TSeqSelection | null,
    { isTyping = false, focus = false } = {}
  ) {
    setCode(serializeSequence(next), isTyping ? 'typing' : 'action');
    if (nextSelection !== undefined) setSelection(nextSelection);
    focusNext.current = focus;
  }

  return { selection, setSelection, connectingFrom, setConnectingFrom, inputRef, commit };
}

export type TSequenceEditing = ReturnType<typeof useSequenceEditing>;
