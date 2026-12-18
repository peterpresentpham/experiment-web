'use client';

import { Copy, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { selectActiveTab, useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';
import DeleteTabDialog from './DeleteTabDialog';
import SortableTabs from './SortableTabs';
import TabItem from './TabItem';
import FileActions from './FileActions';

/** Pages of the document, along the bottom as in diagram editors, with the file actions. */
export default function TabBar() {
  const text = useMessages(mermaidMessages);
  const tabs = useMermaidStore((state) => state.tabs);
  const activeId = useMermaidStore((state) => state.activeId);
  const fn = useMermaidStore((state) => state.fn);
  const [removing, setRemoving] = useState<TMermaidTab | null>(null);

  // Only a first page goes unnamed.
  const nameOf = (tab: TMermaidTab) => tab.name ?? text.pages.name(1);

  function add() {
    const names = new Set(tabs.map(nameOf));
    // Counts on from the pages there are, past any number already taken.
    let index = tabs.length + 1;
    while (names.has(text.pages.name(index))) index++;
    fn.addTabs([{ name: text.pages.name(index), code: text.templates.code.blank }]);
  }

  function duplicate() {
    const tab = selectActiveTab(useMermaidStore.getState());
    const code = tab.code ?? text.templates.code.blank;
    fn.addTabs([{ name: text.pages.copyName(nameOf(tab)), code, docs: tab.docs }], 'next');
  }

  function close(tab: TMermaidTab) {
    // Nothing is lost with an untouched or empty page, so it goes without asking.
    const hasWork = !!tab.docs || (tab.code !== null && tab.code !== text.templates.code.blank);
    if (hasWork) setRemoving(tab);
    else fn.removeTab(tab.id);
  }

  return (
    <footer className="flex shrink-0 flex-wrap items-center gap-1 lg:flex-nowrap">
      <SortableTabs label={text.pages.label} ids={tabs.map((tab) => tab.id)} onMove={fn.moveTab}>
        {tabs.map((tab, index) => (
          <TabItem
            key={tab.id}
            id={tab.id}
            name={nameOf(tab)}
            isActive={tab.id === activeId}
            onSelect={() => fn.selectTab(tab.id)}
            onRename={(name) => fn.renameTab(tab.id, name)}
            onClose={() => close(tab)}
            onMove={(step) => {
              const to = index + step;
              if (to >= 0 && to < tabs.length) fn.moveTab(tab.id, to);
            }}
          />
        ))}
      </SortableTabs>
      <Button
        size="sm"
        variant="ghost"
        className="h-7"
        aria-label={text.pages.add}
        title={text.pages.add}
        onClick={add}
      >
        <Plus />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="h-7"
        aria-label={text.pages.duplicate}
        title={text.pages.duplicate}
        onClick={duplicate}
      >
        <Copy />
      </Button>
      <FileActions />
      <DeleteTabDialog
        name={removing && nameOf(removing)}
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) fn.removeTab(removing.id);
          setRemoving(null);
        }}
      />
    </footer>
  );
}
