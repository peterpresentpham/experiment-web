'use client';

import {
  ArrowLeft,
  CornerDownRight,
  FolderInput,
  IndentDecrease,
  IndentIncrease,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { ReactNode, useState } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from 'src/components/shadcn/popover';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { cn } from 'src/lib/utils';
import { indentBranch, possibleParents } from 'src/services/mermaid/page-outline';
import { useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';

type TProps = {
  tab: TMermaidTab;
  name: string;
  nameOf: (tab: TMermaidTab) => string;
  onAddSub: () => void;
  onRename: () => void;
  onRemove: () => void;
};

type TItemProps = {
  icon: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
};

function Item({ icon, children, disabled, danger, onClick }: TItemProps) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs outline-none hover:bg-accent focus-visible:bg-accent disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5 [&_svg]:shrink-0',
        danger ? 'text-destructive' : '[&_svg]:text-muted-foreground'
      )}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </button>
  );
}

/** What can be done with a page of the outline: add under it, move it, rename or remove it. */
export default function PageActions({ tab, name, nameOf, ...props }: TProps) {
  const text = useMessages(mermaidMessages).pages;
  const tabs = useMermaidStore((state) => state.tabs);
  const { indentTab, placeTab } = useMermaidStore((state) => state.fn);
  const [isOpen, setOpen] = useState(false);
  const [isChoosing, setChoosing] = useState(false);
  const level = tab.level ?? 0;
  const parents = isChoosing ? possibleParents(tabs, tab.id) : [];

  function run(action: () => void) {
    setOpen(false);
    action();
  }

  return (
    <Popover
      open={isOpen}
      onOpenChange={(open) => {
        setOpen(open);
        setChoosing(false);
      }}
    >
      <PopoverTrigger
        aria-label={text.actions(name)}
        title={text.actions(name)}
        // The row is dragged by the pointer: the menu opens without starting a drag.
        onPointerDown={(event) => event.stopPropagation()}
        className="rounded p-1 text-muted-foreground hover:bg-background hover:text-foreground data-[state=open]:bg-background"
      >
        <MoreHorizontal className="size-3.5" />
      </PopoverTrigger>
      <PopoverContent side="right" align="start" className="w-64 p-1" role="menu">
        {isChoosing ? (
          <>
            <Item icon={<ArrowLeft />} onClick={() => setChoosing(false)}>
              {text.back}
            </Item>
            <p className="px-2 pt-1 pb-1.5 text-xs font-medium">{text.moveIntoTitle(name)}</p>
            <div className="max-h-72 overflow-y-auto">
              {level > 0 && (
                <Item
                  icon={<FolderInput />}
                  onClick={() => run(() => placeTab(tab.id, null, 'after'))}
                >
                  {text.toTop}
                </Item>
              )}
              {parents.map((parent) => (
                <Item
                  key={parent.id}
                  icon={(parent.level ?? 0) > 0 ? <CornerDownRight /> : <FolderInput />}
                  onClick={() => run(() => placeTab(tab.id, parent.id, 'inside'))}
                >
                  <span style={{ paddingLeft: `${(parent.level ?? 0) * 0.75}rem` }}>
                    {nameOf(parent)}
                  </span>
                </Item>
              ))}
              {parents.length === 0 && (
                <p className="px-2 py-1.5 text-xs text-muted-foreground">{text.noParent}</p>
              )}
            </div>
          </>
        ) : (
          <>
            <Item icon={<Plus />} disabled={level >= 2} onClick={() => run(props.onAddSub)}>
              {text.addSub}
            </Item>
            <Item icon={<FolderInput />} onClick={() => setChoosing(true)}>
              {text.moveInto}
            </Item>
            <Item
              icon={<IndentDecrease />}
              disabled={!indentBranch(tabs, tab.id, -1)}
              onClick={() => run(() => indentTab(tab.id, -1))}
            >
              {text.outdent}
            </Item>
            <Item
              icon={<IndentIncrease />}
              disabled={!indentBranch(tabs, tab.id, 1)}
              onClick={() => run(() => indentTab(tab.id, 1))}
            >
              {text.indent}
            </Item>
            <div className="my-1 border-t" />
            <Item icon={<Pencil />} onClick={() => run(props.onRename)}>
              {text.rename}
            </Item>
            <Item icon={<Trash2 />} danger onClick={() => run(props.onRemove)}>
              {text.remove}
            </Item>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
