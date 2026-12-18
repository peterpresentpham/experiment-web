'use client';

import { Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { downloadBlob, svgToPng, withFixedSize } from 'src/services/mermaid/export';
import { renderMermaid } from 'src/services/mermaid/render';
import { encodeDiagram, SHARE_PARAM } from 'src/services/mermaid/share';
import { useMermaidStore } from 'src/states/mermaid.state';
import ExportSelect from './ExportSelect';
import useDiagramFile from './useDiagramFile';

type TProps = {
  code: string;
  /** Name of the open page, used for the exported image. */
  name: string;
};

/** Exporting the page and sharing it as a link. */
export default function ShareActions({ code, name }: TProps) {
  const text = useMessages(mermaidMessages);
  const { save } = useDiagramFile();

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
      const { groupAreas } = useMermaidStore.getState();
      const svg = await renderMermaid(code, false, { groupAreas });
      const blob =
        format === 'svg'
          ? new Blob([withFixedSize(svg)], { type: 'image/svg+xml' })
          : await svgToPng(svg, '#ffffff').catch(async () =>
              // The browser refused HTML labels in an image: SVG text, without font sizes.
              svgToPng(
                await renderMermaid(code, false, { groupAreas, htmlLabels: false }),
                '#ffffff'
              )
            );
      downloadBlob(blob, `${name}.${format}`);
    } catch {
      toast.error(text.exportFailed);
    }
  }

  return (
    <>
      <ExportSelect onExport={(format) => void (format === 'md' ? save() : download(format))} />
      <Button size="sm" aria-label={text.actions.share} onClick={() => void copyLink()}>
        <Link2 />
        <span className="hidden sm:inline">{text.actions.share}</span>
      </Button>
    </>
  );
}
