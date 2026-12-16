'use client';

import { SquareDashed } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

type TProps = {
  isClear: boolean;
  onToggle: () => void;
};

/** Switches the fill of a shape, a frame or a group off and back on. */
export default function ClearToggle({ isClear, onToggle }: TProps) {
  const { panel } = useMessages(mermaidMessages);

  return (
    <Button
      size="sm"
      variant={isClear ? 'secondary' : 'outline'}
      aria-pressed={isClear}
      onClick={onToggle}
    >
      <SquareDashed /> {panel.transparent}
    </Button>
  );
}
