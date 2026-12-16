'use client';

import { Copy, Group, Trash2, Users, X } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TNudge } from 'src/services/mermaid/neighbor';
import ClearToggle from './ClearToggle';
import NudgeButtons from './NudgeButtons';

type TProps = {
  count: number;
  isClear: boolean;
  onClear: () => void;
  onFrame: () => void;
  onGroup: () => void;
  onDuplicate: () => void;
  onNudge: (direction: TNudge) => void;
  onRemove: () => void;
  onClose: () => void;
};

/** Controls shown while several shapes or frames are selected. */
export default function ManyBar({
  count,
  isClear,
  onClear,
  onFrame,
  onGroup,
  onDuplicate,
  onNudge,
  onRemove,
  onClose,
}: TProps) {
  const { panel } = useMessages(mermaidMessages);

  return (
    <div className="absolute inset-x-1 bottom-1 z-10 mx-auto flex w-fit max-w-[calc(100%-0.5rem)] flex-wrap items-center justify-center gap-1.5 rounded-xl border bg-popover p-1.5 shadow-lg">
      <span className="px-1 text-xs text-muted-foreground" role="status">
        {panel.selectedCount(count)}
      </span>
      <Button size="sm" onClick={onGroup}>
        <Users /> {panel.groupMany}
      </Button>
      <Button size="sm" variant="outline" onClick={onFrame}>
        <Group /> {panel.frameMany}
      </Button>
      <ClearToggle isClear={isClear} onToggle={onClear} />
      <NudgeButtons onNudge={onNudge} />
      <Button size="sm" variant="outline" title={panel.duplicate} onClick={onDuplicate}>
        <Copy /> {panel.duplicateMany}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        aria-label={panel.removeMany}
        title={panel.removeMany}
        className="text-destructive hover:text-destructive"
        onClick={onRemove}
      >
        <Trash2 />
      </Button>
      <Button size="sm" variant="ghost" aria-label={panel.close} onClick={onClose}>
        <X />
      </Button>
    </div>
  );
}
