'use client';

import { Download, Link2, Redo2, Undo2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { downloadBlob, svgToPng, withFixedSize } from 'src/services/mermaid/export';
import { renderMermaid } from 'src/services/mermaid/render';
import { encodeDiagram, SHARE_PARAM } from 'src/services/mermaid/share';
import { useMermaidStore } from 'src/states/mermaid.state';

type TProps = {
  code: string;
  /** Name of the open page, used for the exported image. */
  name: string;
};

export default function MermaidToolbar({ code, name }: TProps) {
  const text = useMessages(mermaidMessages);
  const fn = useMermaidStore((state) => state.fn);
  const history = useMermaidStore((state) => state.history[state.activeId]);

  async function copyLink() {
    try {
      const url = new URL(window.location.href);
      url.hash = `${SHARE_PARAM}${await encodeDiagram(code)}`;
      await navigator.clipboard.writeText(url.href);
      toast.success(text.share.copied);
    } catch {
      toast.error(text.share.failed);
    }
  }

  // Exports always use the light theme, which reads well wherever the image is pasted.
  async function download(format: 'svg' | 'png') {
    try {
      const svg = await renderMermaid(code, false);
      const blob =
        format === 'svg'
          ? new Blob([withFixedSize(svg)], { type: 'image/svg+xml' })
          : await svgToPng(svg, '#ffffff');
      downloadBlob(blob, `${name}.${format}`);
    } catch {
      toast.error(text.exportFailed);
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        size="sm"
        variant="ghost"
        aria-label={text.actions.undo}
        title={text.actions.undo}
        disabled={!history?.past.length}
        onClick={fn.undo}
      >
        <Undo2 />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        aria-label={text.actions.redo}
        title={text.actions.redo}
        disabled={!history?.future.length}
        onClick={fn.redo}
      >
        <Redo2 />
      </Button>
      <Button size="sm" variant="outline" className="h-7" onClick={() => void download('svg')}>
        <Download /> {text.actions.downloadSvg}
      </Button>
      <Button size="sm" variant="outline" className="h-7" onClick={() => void download('png')}>
        <Download /> {text.actions.downloadPng}
      </Button>
      <Button size="sm" className="h-7" onClick={() => void copyLink()}>
        <Link2 /> {text.actions.share}
      </Button>
    </div>
  );
}
