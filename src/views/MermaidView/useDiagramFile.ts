'use client';

import { useRef } from 'react';
import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { fromDocument, toDocument } from 'src/services/mermaid/document';
import { downloadBlob } from 'src/services/mermaid/export';
import { fingerprint } from 'src/services/mermaid/save-state';
import { tidyCode } from 'src/services/mermaid/tidy-code';
import { useMermaidStore } from 'src/states/mermaid.state';
import { pagesOf } from './pagesOf';
import useProjectPages, { MAX_FILE_BYTES } from './useProjectPages';

/** Longest time spent on reordering the links of all pages before a download. */
const TIDY_MS = 5000;
const TIDY_PAGE_MS = 1500;

/** What to do with a file just picked while there are unsaved pages; null leaves them alone. */
export type TOpenChoice = 'replace' | 'add' | null;

/**
 * Every page as one file, downloaded and opened again as a copy: the way that works in all
 * browsers. What was downloaded or opened last tells whether there are unsaved changes.
 */
export default function useDiagramFile() {
  const text = useMessages(mermaidMessages);

  const { currentContent, show } = useProjectPages();
  const isSaving = useRef(false);

  async function save() {
    if (isSaving.current) return;
    isSaving.current = true;
    try {
      await download();
    } finally {
      isSaving.current = false;
    }
  }

  async function download() {
    const { savedCopy, fn } = useMermaidStore.getState();
    // Edits made while the code is being tidied are not in the file.
    const mark = fingerprint(currentContent());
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
    const name = `${savedCopy?.name.replace(/\.[^.]*$/, '') ?? text.pages.fileName}.md`;
    downloadBlob(blob, name);
    fn.setSavedCopy({ name, how: 'downloaded', mark });
  }

  async function read(file: File, choose: () => Promise<TOpenChoice>) {
    const name = file.name.replace(/\.[^.]*$/, '');
    const pages = file.size > MAX_FILE_BYTES ? [] : fromDocument(await file.text(), name);
    if (pages.length === 0) return void toast.error(text.pages.nothingFound);
    const choice = await choose();
    if (!choice) return;

    const { fn } = useMermaidStore.getState();
    if (choice == 'add') fn.addTabs(pages);
    else {
      show(pages);
      fn.setSavedCopy({ name: file.name, how: 'opened', mark: fingerprint(currentContent()) });
    }
    toast.success(text.pages.opened(pages.length));
  }

  /** `choose` is asked once a file with pages is picked. */
  function open(choose: () => Promise<TOpenChoice>) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.md,.mmd,.mermaid,.txt,text/markdown,text/plain';
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) void read(file, choose);
    };
    input.click();
  }

  return { save, open };
}
