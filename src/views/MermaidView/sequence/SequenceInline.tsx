'use client';

import { useRef } from 'react';
import { Textarea } from 'src/components/shadcn/textarea';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

export type TSeqInlineEdit = {
  text: string;
  /** Centre of the edited text and the field's width, in the canvas' own pixels. */
  box: { x: number; y: number; width: number };
};

type TProps = {
  edit: TSeqInlineEdit;
  /** `null` leaves the text as it was. */
  onClose: (text: string | null) => void;
};

/** The text field laid over the column name, step or note being edited. */
export default function SequenceInline({ edit, onClose }: TProps) {
  const { panel } = useMessages(mermaidMessages);
  // Closing unmounts the field, which blurs it: only the first answer counts.
  const isDone = useRef(false);

  function finish(text: string | null) {
    if (isDone.current) return;
    isDone.current = true;
    onClose(text);
  }

  return (
    <Textarea
      autoFocus
      aria-label={panel.editText}
      defaultValue={edit.text}
      rows={1}
      onFocus={(event) => event.target.select()}
      onBlur={(event) => finish(event.target.value)}
      onKeyDown={(event) => {
        // Enter while composing belongs to the input method, as with Vietnamese Telex.
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Escape') finish(null);
        else if (event.key === 'Enter' && !event.shiftKey) {
          event.preventDefault();
          finish(event.currentTarget.value);
        }
      }}
      style={{ left: edit.box.x - edit.box.width / 2, top: edit.box.y, width: edit.box.width }}
      className="absolute z-20 max-h-32 min-h-9 -translate-y-1/2 resize-none border-primary bg-background py-1.5 text-center shadow-md md:text-sm"
    />
  );
}
