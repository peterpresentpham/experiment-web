'use client';

import { Copy, ListTree, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { Popover, PopoverContent, PopoverTrigger } from 'src/components/shadcn/popover';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { branchEnd } from 'src/services/mermaid/page-outline';
import { selectActiveTab, useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';
import DeleteTabDialog from './DeleteTabDialog';
import FileActions from './FileActions';
import PageTree from './pages/PageTree';
import SortableTabs from './SortableTabs';
import TabItem from './TabItem';

/**
 * Pages of the document along the bottom, as in diagram editors, with the file actions. A tab
 * stands for a page and the pages under it; the outline of all pages opens from the first button.
 */
export default function TabBar() {
  const text = useMessages(mermaidMessages);
  const tabs = useMermaidStore((state) => state.tabs);
  const activeId = useMermaidStore((state) => state.activeId);
  const fn = useMermaidStore((state) => state.fn);
  const [removing, setRemoving] = useState<TMermaidTab | null>(null);
  const [isTreeOpen, setTreeOpen] = useState(false);

  // Only a first page goes unnamed.
  const nameOf = (tab: TMermaidTab) => tab.name ?? text.pages.name(1);
  // One tab for each page of its own, with the pages under it in its menu.
  const roots = tabs.flatMap((tab, index) =>
    (tab.level ?? 0) === 0 ? [{ tab, index, end: branchEnd(tabs, index) }] : []
  );

  function newPage() {
    const names = new Set(tabs.map(nameOf));
    // Counts on from the pages there are, past any number already taken.
    let index = tabs.length + 1;
    while (names.has(text.pages.name(index))) index++;
    return { name: text.pages.name(index), code: text.templates.code.blank };
  }

  function duplicate() {
    const tab = selectActiveTab(useMermaidStore.getState());
    const code = tab.code ?? text.templates.code.blank;
    fn.addTabs(
      [{ name: text.pages.copyName(nameOf(tab)), code, docs: tab.docs, level: tab.level }],
      'next'
    );
  }

  function closePage(tab: TMermaidTab) {
    // Nothing is lost with an untouched or empty page, so it goes without asking.
    const hasWork = !!tab.docs || (tab.code !== null && tab.code !== text.templates.code.blank);
    if (hasWork) setRemoving(tab);
    else fn.removeTab(tab.id);
  }

  /** The outline of some pages; `closeMenu` closes the menu holding it. */
  function tree(pages: TMermaidTab[], closeMenu: () => void, addLabel: string, onAdd: () => void) {
    return (
      <PageTree
        pages={pages}
        nameOf={nameOf}
        onSelect={(id) => {
          fn.selectTab(id);
          closeMenu();
        }}
        onAddSub={(parentId) => fn.addSubTab(parentId, newPage())}
        onRemove={(tab) => {
          closeMenu();
          closePage(tab);
        }}
        footer={
          <Button size="sm" variant="ghost" className="h-8 justify-start" onClick={onAdd}>
            <Plus />
            {addLabel}
          </Button>
        }
      />
    );
  }

  return (
    <footer className="flex shrink-0 flex-wrap items-center gap-1 lg:flex-nowrap">
      <Popover open={isTreeOpen} onOpenChange={setTreeOpen}>
        <PopoverTrigger asChild>
          <Button size="sm" variant="outline" className="h-7 shrink-0 gap-1.5 px-2 text-xs">
            <ListTree />
            {text.pages.allCount(tabs.length)}
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" align="start" className="flex max-h-[75dvh] w-96 flex-col p-0">
          <p className="border-b px-3 py-2 text-xs font-medium">{text.pages.all}</p>
          {tree(
            tabs,
            () => setTreeOpen(false),
            text.pages.add,
            () => fn.addTabs([newPage()])
          )}
        </PopoverContent>
      </Popover>
      <SortableTabs
        label={text.pages.label}
        ids={roots.map(({ tab }) => tab.id)}
        // Dropped onto a group: the store counts places among all pages.
        onMove={(id, index) => fn.moveTab(id, tabs.indexOf(roots[index].tab))}
      >
        {roots.map(({ tab, index, end }, place) => {
          const group = tabs.slice(index, end);
          // A group with the open page in it shows that page.
          const shown = group.find((page) => page.id === activeId) ?? tab;
          return (
            <TabItem
              key={tab.id}
              id={tab.id}
              name={nameOf(shown)}
              parentName={shown === tab ? undefined : nameOf(tab)}
              isActive={shown.id === activeId}
              childCount={group.length - 1}
              menu={(closeMenu) =>
                tree(group, closeMenu, text.pages.addSubTo(nameOf(tab)), () =>
                  fn.addSubTab(tab.id, newPage())
                )
              }
              onSelect={() => fn.selectTab(shown.id)}
              onRename={(name) => fn.renameTab(shown.id, name)}
              onClose={() => closePage(shown)}
              onMove={(step) => {
                const next = roots[place + step];
                if (next) fn.moveTab(tab.id, next.index);
              }}
            />
          );
        })}
      </SortableTabs>
      <Button
        size="sm"
        variant="ghost"
        className="h-7"
        aria-label={text.pages.add}
        title={text.pages.add}
        onClick={() => fn.addTabs([newPage()])}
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
