'use client';

import { useRef } from 'react';
import { Textarea } from 'src/components/shadcn/textarea';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import type { TInlineEdit } from './useInlineEdit';

type TProps = {
  edit: TInlineEdit;
  onClose: (text: string | null) => void;
};

/** The text field laid over the element being renamed. */
export default function InlineLabel({ edit, onClose }: TProps) {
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
      style={{ left: edit.box.x, top: edit.box.y, width: edit.box.width }}
      className="absolute z-20 max-h-32 min-h-9 -translate-y-1/2 resize-none border-primary bg-background py-1.5 text-center shadow-md md:text-sm"
    />
  );
}
