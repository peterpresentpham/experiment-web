'use client';

import { useMemo } from 'react';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { componentsOf } from 'src/services/mermaid/shared-nodes';
import { useMermaidStore } from 'src/states/mermaid.state';

/** The components of all pages, and the name each page is shown by. */
export default function useComponents() {
  const text = useMessages(mermaidMessages);
  const tabs = useMermaidStore((state) => state.tabs);
  const components = useMemo(() => componentsOf(tabs), [tabs]);
  const pageNames = useMemo(
    () => new Map(tabs.map((tab, index) => [tab.id, tab.name ?? text.pages.name(index + 1)])),
    [tabs, text.pages]
  );
  return { tabs, components, pageNames };
}
