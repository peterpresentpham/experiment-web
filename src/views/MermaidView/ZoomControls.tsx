'use client';

import { Minus, Plus } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

type TProps = {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
};

/** Floats over the drawing, at the top: the bar of the selection takes the bottom. */
export default function ZoomControls({ scale, onZoomIn, onZoomOut, onFit }: TProps) {
  const { diagram } = useMessages(mermaidMessages);

  return (
    <div
      role="toolbar"
      aria-label={diagram.zoom}
      className="absolute top-2 right-2 z-10 flex items-center rounded-lg border bg-popover shadow-sm"
    >
      <Button
        size="sm"
        variant="ghost"
        className="h-7"
        aria-label={diagram.zoomOut}
        title={diagram.zoomOut}
        onClick={onZoomOut}
      >
        <Minus />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="h-7 w-12 px-0 text-xs"
        title={diagram.fit}
        onClick={onFit}
      >
        {Math.round(scale * 100)}%
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="h-7"
        aria-label={diagram.zoomIn}
        title={diagram.zoomIn}
        onClick={onZoomIn}
      >
        <Plus />
      </Button>
    </div>
  );
}
