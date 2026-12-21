'use client';

import { Library } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader } from 'src/components/shadcn/dialog';
import { Input } from 'src/components/shadcn/input';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { TComponent } from 'src/services/mermaid/shared-nodes';
import { TFlowchart } from 'src/types/mermaid.type';
import FlowShape from './FlowShape';
import useComponents from './useComponents';

type TProps = {
  chart: TFlowchart;
  onAdd: (component: TComponent) => void;
};

/** Shapes drawn on any page, to draw again here as they already look. */
export default function ComponentLibrary({ chart, onAdd }: TProps) {
  const { library } = useMessages(mermaidMessages);
  const { components, pageNames } = useComponents();
  const [isOpen, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const here = new Set(chart.nodes.map((node) => node.id));
  const wanted = query.trim().toLowerCase();
  const shown = components.filter((item) =>
    `${item.name} ${item.isShared ? item.id : ''}`.toLowerCase().includes(wanted)
  );
  const sections = [
    { title: library.shared, items: shown.filter((item) => item.isShared) },
    { title: library.copies, items: shown.filter((item) => !item.isShared) },
  ].filter((section) => section.items.length > 0);

  function row(component: TComponent) {
    const isHere = component.isShared && here.has(component.id);
    const pages = [...new Set(component.places.map((place) => pageNames.get(place.tabId)))];
    return (
      <li key={`${component.places[0].tabId}:${component.id}`}>
        <button
          type="button"
          onClick={() => {
            onAdd(component);
            setOpen(false);
          }}
          className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left hover:bg-accent"
        >
          <FlowShape shape={component.shape} width={28} height={20} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">
              {component.name}
              {component.isShared && (
                <code className="ml-1.5 text-xs font-normal text-muted-foreground">
                  {component.id}
                </code>
              )}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {pages.join(', ')}
              {isHere && ` · ${library.here}`}
            </span>
          </span>
        </button>
      </li>
    );
  }

  return (
    <>
      <button
        type="button"
        title={library.title}
        onClick={() => setOpen(true)}
        className="flex min-w-15 shrink-0 flex-col items-center gap-0.5 rounded-md border border-transparent py-1.5 text-[10px] leading-tight text-muted-foreground transition-colors outline-none hover:border-primary/40 hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Library className="size-6 text-foreground" />
        {library.open}
      </button>
      <Dialog open={isOpen} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined} className="flex max-h-[80dvh] flex-col">
          <DialogHeader>{library.title}</DialogHeader>
          <p className="text-xs text-muted-foreground">{library.hint}</p>
          <Input
            autoFocus
            value={query}
            placeholder={library.search}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ul className="-mx-2 min-h-0 flex-1 overflow-y-auto">
            {shown.length === 0 && (
              <li className="px-2 py-4 text-center text-sm text-muted-foreground">
                {library.empty}
              </li>
            )}
            {sections.map((section) => (
              <li key={section.title}>
                <h3 className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                  {section.title}
                </h3>
                <ul>{section.items.map(row)}</ul>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
