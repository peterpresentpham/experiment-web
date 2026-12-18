'use client';

import { useEffect, useMemo } from 'react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { saveStateOf, TSavePhase } from 'src/services/mermaid/save-state';
import { useMermaidStore } from 'src/states/mermaid.state';
import useProjectPages from './useProjectPages';

type TProject = { name: string | null; phase: TSavePhase; written: string | null };

/** Whether the pages are in a file, with a warning on leaving while they are not. */
export default function useSaveStatus({ name, phase, written }: TProject) {
  const text = useMessages(mermaidMessages);
  const tabs = useMermaidStore((state) => state.tabs);
  const copy = useMermaidStore((state) => state.savedCopy);
  const { contentOf } = useProjectPages();
  const blank = text.templates.code.blank;

  const { state, isUnsaved } = useMemo(
    () =>
      saveStateOf({
        content: contentOf(tabs),
        hasWork: tabs.some((tab) => !!tab.docs || (tab.code !== null && tab.code !== blank)),
        project: name === null ? null : { phase, written },
        copy,
      }),
    [blank, contentOf, copy, name, phase, tabs, written]
  );

  useEffect(() => {
    if (!isUnsaved) return;
    // The browser shows its own question; the page can only ask for it.
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isUnsaved]);

  return { state, isUnsaved, fileName: name ?? copy?.name ?? null };
}
