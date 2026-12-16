'use client';

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TNudge } from 'src/services/mermaid/neighbor';

const BUTTONS = [
  ['left', ArrowLeft],
  ['up', ArrowUp],
  ['down', ArrowDown],
  ['right', ArrowRight],
] as const;

export default function NudgeButtons({ onNudge }: { onNudge: (direction: TNudge) => void }) {
  const { diagram } = useMessages(mermaidMessages);

  return (
    <div role="group" aria-label={diagram.nudge.label} className="flex rounded-md border">
      {BUTTONS.map(([direction, Icon]) => (
        <Button
          key={direction}
          size="sm"
          variant="ghost"
          className="px-1.5"
          aria-label={diagram.nudge[direction]}
          title={diagram.nudge[direction]}
          onClick={() => onNudge(direction)}
        >
          <Icon />
        </Button>
      ))}
    </div>
  );
}
