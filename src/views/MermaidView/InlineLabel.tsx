'use client';

import { useRef } from 'react';
import { Textarea } from 'src/components/shadcn/textarea';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import RichLabel from './RichLabel';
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
  // The text of a shape as it is changed: the field is left to itself until it closes.
  const draft = useRef(edit.text);

  function finish(text: string | null) {
    if (isDone.current) return;
    isDone.current = true;
    onClose(text);
  }

  const style = { left: edit.box.x, top: edit.box.y, width: edit.box.width };
  if (edit.target.type === 'node') {
    return (
      // The buttons float above the field, and keep the focus in it.
      <div
        style={style}
        className="absolute z-20 flex -translate-y-1/2 flex-col-reverse items-center gap-1"
      >
        <RichLabel
          label={panel.editText}
          value={edit.text}
          onChange={(text) => (draft.current = text)}
          onDone={() => finish(draft.current)}
          onCancel={() => finish(null)}
          onBlur={() => finish(draft.current)}
          autoFocus
          hasToolbar
          className="max-h-32 min-h-9 w-full border-primary py-1.5 text-center shadow-md"
          toolbarClassName="rounded-md border bg-popover p-0.5 shadow-md"
        />
      </div>
    );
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
      style={style}
      className="absolute z-20 max-h-32 min-h-9 -translate-y-1/2 resize-none border-primary bg-background py-1.5 text-center shadow-md md:text-sm"
    />
  );
}
