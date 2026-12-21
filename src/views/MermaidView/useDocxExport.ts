'use client';

import { useRef } from 'react';
import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { downloadBlob } from 'src/services/mermaid/export';
import { diagramPng } from 'src/services/mermaid/export-image';
import { useMermaidStore } from 'src/states/mermaid.state';
import { pagesOf } from './pagesOf';

/**
 * Every page as a Word file: its name, the diagram as a picture, as this editor draws it, and its
 * docs. Unlike the Markdown file it cannot be opened again, so it does not count as saved.
 */
export default function useDocxExport() {
  const text = useMessages(mermaidMessages);
  const isBusy = useRef(false);

  async function build() {
    const { tabs, groupAreas, savedCopy } = useMermaidStore.getState();
    const pages = pagesOf(tabs, {
      firstName: text.pages.name(1),
      blank: text.templates.code.blank,
      member: text.panel.member,
    });
    // Loaded only now: the library is large and most visits never export.
    const docx = import('src/services/mermaid/docx');
    const notice = toast.loading(text.pages.drawing(0, pages.length));
    try {
      const drawn = [];
      for (const [index, page] of pages.entries()) {
        toast.loading(text.pages.drawing(index + 1, pages.length), { id: notice });
        // A diagram with an error keeps its code instead of a picture.
        const png = await diagramPng(page.code, groupAreas).catch(() => null);
        const image = png && { ...png, data: new Uint8Array(await png.blob.arrayBuffer()) };
        drawn.push({ ...page, image: image ?? undefined });
      }
      const blob = await (await docx).docxBlob(drawn);
      const name = savedCopy?.name.replace(/\.[^.]*$/, '') ?? text.pages.fileName;
      downloadBlob(blob, `${name}.docx`);
    } finally {
      toast.dismiss(notice);
    }
  }

  return async function exportDocx() {
    if (isBusy.current) return;
    isBusy.current = true;
    try {
      await build();
    } catch {
      toast.error(text.exportFailed);
    } finally {
      isBusy.current = false;
    }
  };
}
