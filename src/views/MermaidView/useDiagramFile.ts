'use client';

import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { fromDocument, toDocument } from 'src/services/mermaid/document';
import { downloadBlob } from 'src/services/mermaid/export';
import { tidyCode } from 'src/services/mermaid/tidy-code';
import { isUntouched, useMermaidStore } from 'src/states/mermaid.state';

import { pagesOf } from './pagesOf';

const MAX_FILE_BYTES = 2_000_000;
/** Longest time spent on reordering the links of all pages before a download. */
const TIDY_MS = 5000;
const TIDY_PAGE_MS = 1500;

/** Saving every page to one file on the computer, and opening such a file again. */
export default function useDiagramFile() {
  const text = useMessages(mermaidMessages);

  async function save() {
    const pages = pagesOf(useMermaidStore.getState().tabs, {
      firstName: text.pages.name(1),
      blank: text.templates.code.blank,
      member: text.panel.member,
    });
    const notice = toast.loading(text.pages.tidying);
    const budget = Math.min(TIDY_PAGE_MS, TIDY_MS / pages.length);
    const tidied: typeof pages = [];
    for (const page of pages) {
      tidied.push({ ...page, code: await tidyCode(page.code, budget) });
    }
    toast.dismiss(notice);
    const blob = new Blob([toDocument(tidied)], { type: 'text/markdown' });
    downloadBlob(blob, `${text.pages.fileName}.md`);
  }

  /** The pages of the file are added: nothing that is open gets replaced. */
  async function read(file: File) {
    const name = file.name.replace(/\.[^.]*$/, '');
    const pages = file.size > MAX_FILE_BYTES ? [] : fromDocument(await file.text(), name);
    if (pages.length === 0) return void toast.error(text.pages.nothingFound);

    const { tabs, fn } = useMermaidStore.getState();
    const sample = isUntouched(tabs) ? tabs[0].id : null;
    fn.addTabs(pages);
    if (sample) fn.removeTab(sample);
    toast.success(text.pages.opened(pages.length));
  }

  function open() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.md,.mmd,.mermaid,.txt,text/markdown,text/plain';
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) void read(file);
    };
    input.click();
  }

  return { save, open };
}
