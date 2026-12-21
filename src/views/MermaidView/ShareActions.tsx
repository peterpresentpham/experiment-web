'use client';

import { Link2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { downloadBlob, withFixedSize } from 'src/services/mermaid/export';
import { diagramPng } from 'src/services/mermaid/export-image';
import { renderMermaid } from 'src/services/mermaid/render';
import { encodeDiagram, SHARE_PARAM } from 'src/services/mermaid/share';
import { useMermaidStore } from 'src/states/mermaid.state';
import ExportSelect, { TExportFormat } from './ExportSelect';
import useDocxExport from './useDocxExport';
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
  const exportDocx = useDocxExport();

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
      const blob =
        format === 'svg'
          ? new Blob([withFixedSize(await renderMermaid(code, false, { groupAreas }))], {
              type: 'image/svg+xml',
            })
          : (await diagramPng(code, groupAreas)).blob;
      downloadBlob(blob, `${name}.${format}`);
    } catch {
      toast.error(text.exportFailed);
    }
  }

  function exportAs(format: TExportFormat) {
    if (format === 'md') return save();
    if (format === 'docx') return exportDocx();
    return download(format);
  }

  return (
    <>
      <ExportSelect onExport={(format) => void exportAs(format)} />
      <Button size="sm" aria-label={text.actions.share} onClick={() => void copyLink()}>
        <Link2 />
        <span className="hidden sm:inline">{text.actions.share}</span>
      </Button>
    </>
  );
}
