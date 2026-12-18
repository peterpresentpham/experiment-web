import { useCallback } from 'react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { fromDocument, toDocument } from 'src/services/mermaid/document';
import { selectActiveTab, useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';
import { pagesOf } from './pagesOf';

export const MAX_FILE_BYTES = 2_000_000;
const FENCE = /^\s*(`{3,}|~{3,})\s*mermaid\s*$/m;

/** The open pages as the content of a project file, and back. */
export default function useProjectPages() {
  const text = useMessages(mermaidMessages);

  const contentOf = useCallback(
    (tabs: TMermaidTab[]) =>
      toDocument(
        pagesOf(tabs, {
          firstName: text.pages.name(1),
          blank: text.templates.code.blank,
          member: text.panel.member,
        })
      ),
    [text]
  );

  const currentContent = useCallback(() => contentOf(useMermaidStore.getState().tabs), [contentOf]);

  /** An empty file is a blank page. Null when the file has no diagram. */
  const pagesIn = useCallback(
    (raw: string, fileName: string) => {
      if (raw.length > MAX_FILE_BYTES) return null;
      if (!raw.trim()) return [{ name: text.pages.name(1), code: text.templates.code.blank }];
      return FENCE.test(raw) ? fromDocument(raw, fileName.replace(/\.[^.]*$/, '')) : null;
    },
    [text]
  );

  /** Replaces the open pages with the file's, staying on the page of the same name. */
  const show = useCallback(
    (raw: string, fileName: string) => {
      const pages = pagesIn(raw, fileName);
      if (!pages) return false;
      const { name } = selectActiveTab(useMermaidStore.getState());
      const { fn } = useMermaidStore.getState();
      fn.replaceTabs(pages);
      const same = useMermaidStore.getState().tabs.find((tab) => tab.name === name);
      if (same) fn.selectTab(same.id);
      return true;
    },
    [pagesIn]
  );

  return { contentOf, currentContent, pagesIn, show };
}
