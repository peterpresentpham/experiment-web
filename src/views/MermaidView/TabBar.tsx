'use client';

import { Copy, FolderOpen, Plus, Save } from 'lucide-react';
import { useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { selectActiveTab, useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';
import DeleteTabDialog from './DeleteTabDialog';
import TabItem from './TabItem';
import useDiagramFile from './useDiagramFile';

/** Pages of the document, along the bottom as in diagram editors, with the file actions. */
export default function TabBar() {
  const text = useMessages(mermaidMessages);
  const tabs = useMermaidStore((state) => state.tabs);
  const activeId = useMermaidStore((state) => state.activeId);
  const fn = useMermaidStore((state) => state.fn);
  const [removing, setRemoving] = useState<TMermaidTab | null>(null);
  const { save, open } = useDiagramFile();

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
    const code = tab.code ?? text.templates.code.flowchart;
    fn.addTabs([{ name: text.pages.copyName(nameOf(tab)), code }], 'next');
  }

  function close(tab: TMermaidTab) {
    // Nothing is lost with an untouched or empty page, so it goes without asking.
    const hasWork = tab.code !== null && tab.code !== text.templates.code.blank;
    if (hasWork) setRemoving(tab);
    else fn.removeTab(tab.id);
  }

  return (
    <footer className="flex shrink-0 items-center gap-1">
      <div
        role="tablist"
        aria-label={text.pages.label}
        className="flex min-w-0 gap-1 overflow-x-auto"
      >
        {tabs.map((tab, index) => (
          <TabItem
            key={tab.id}
            id={tab.id}
            name={nameOf(tab)}
            isActive={tab.id === activeId}
            onSelect={() => fn.selectTab(tab.id)}
            onRename={(name) => fn.renameTab(tab.id, name)}
            onClose={() => close(tab)}
            onDropTab={(dragged) => fn.moveTab(dragged, index)}
          />
        ))}
      </div>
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
      <Button size="sm" variant="outline" className="ml-auto h-7" onClick={open}>
        <FolderOpen /> {text.pages.openFile}
      </Button>
      <Button size="sm" variant="outline" className="h-7" onClick={save}>
        <Save /> {text.pages.saveFile}
      </Button>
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
