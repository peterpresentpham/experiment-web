import { RefObject, useState } from 'react';
import { Textarea } from 'src/components/shadcn/textarea';

type TProps = {
  ref: RefObject<HTMLElement | null>;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onDone: () => void;
};

/** Keeps its own text, so spaces and empty values survive the round trip through the code. */
export default function LabelInput({ ref, label, value, onChange, onDone }: TProps) {
  const current = value.trim();
  const [draft, setDraft] = useState(current);
  const [seen, setSeen] = useState(current);

  // Undo or typing in the code changes the label from outside the field.
  if (current !== seen) {
    setSeen(current);
    if (current !== draft.trim()) setDraft(current);
  }

  return (
    <Textarea
      ref={ref as RefObject<HTMLTextAreaElement | null>}
      aria-label={label}
      placeholder={label}
      value={draft}
      rows={1}
      onChange={(event) => {
        setDraft(event.target.value);
        onChange(event.target.value);
      }}
      onKeyDown={(event) => {
        // Enter finishes; Shift+Enter breaks the line.
        if (event.key === 'Escape' || (event.key === 'Enter' && !event.shiftKey)) {
          event.preventDefault();
          onDone();
        }
      }}
      className="max-h-24 min-h-8 w-48 resize-none py-1 md:text-sm"
    />
  );
}
