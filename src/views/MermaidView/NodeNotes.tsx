'use client';

import { Link2, NotebookPen, Unlink } from 'lucide-react';
import { useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import {
  findNodeNotes,
  giveNoteId,
  itemOf,
  nodeName,
  noteItemsOf,
  setNodeNote,
  shareNote,
  TNodeRef,
  unshareNote,
} from 'src/services/mermaid/node-notes';
import {
  isSharedId,
  otherPlaces,
  sharedElsewhere,
  sharedIdFor,
} from 'src/services/mermaid/shared-nodes';
import { titleDepth } from 'src/services/mermaid/document';
import { useMermaidStore } from 'src/states/mermaid.state';
import { TFlowNode } from 'src/types/mermaid.type';
import BarSelect from './BarSelect';
import useComponents from './useComponents';

type TProps = {
  node: TFlowNode;
  /** Gives the node a shared id, in the code of the page. */
  onShare: (id: string) => void;
};

const docsOf = (id: string) =>
  useMermaidStore.getState().tabs.find((tab) => tab.id === id)?.docs ?? '';

const SMALL = 'h-6 px-2 text-xs';

/**
 * What the docs say about the selected shape: its own note, written here, and the other text
 * that names it. A note is a list item of the docs, so the file reads well as it is. A shape with
 * a shared id is one component on every page drawing that id, and its note is found on any page.
 */
export default function NodeNotes({ node, onShare }: TProps) {
  const { notes } = useMessages(mermaidMessages);
  const activeId = useMermaidStore((state) => state.activeId);
  const { writeDocs, showInDocs, selectTab } = useMermaidStore((state) => state.fn);
  const { tabs, components, pageNames } = useComponents();
  const name = nodeName(node.label);
  const isShared = isSharedId(node.id);
  const ref: TNodeRef = isShared ? { name, id: node.id } : { name };

  // The open page first: its docs win when several pages hold a note for the same id. A shape
  // of one page has its note in that page only.
  const pages = isShared
    ? [...tabs].sort((a, b) => Number(b.id === activeId) - Number(a.id === activeId))
    : tabs.filter((tab) => tab.id === activeId);
  const owner = pages.find((tab) => itemOf(tab.docs ?? '', ref));
  const ownItem = owner && itemOf(owner.docs ?? '', ref);
  const found = findNodeNotes(owner?.docs ?? '', ref);
  const mentions = tabs.flatMap((tab) =>
    findNodeNotes(tab.docs ?? '', ref).mentions.map((text) => ({ tabId: tab.id, text }))
  );
  const others = pages.flatMap((tab) =>
    noteItemsOf(tab.docs ?? '')
      // Not the note the shape already has.
      .filter((item) => !(tab.id === owner?.id && item.start === ownItem?.start))
      .map((item) => ({ tabId: tab.id, item }))
  );
  const elsewhere = otherPlaces(components, node.id, activeId);
  // Components called the same come first: most likely the one this shape is.
  const linkable = sharedElsewhere(components, activeId).sort(
    (a, b) =>
      Number(b.name.toLowerCase() === name.toLowerCase()) -
      Number(a.name.toLowerCase() === name.toLowerCase())
  );
  // Typed text is kept as it is: the docs get it tidied, without trailing spaces.
  const [draft, setDraft] = useState(found.note);
  if (!name) return null;

  function write(note: string) {
    setDraft(note);
    const tabId = owner?.id ?? activeId;
    const level = tabs.find((tab) => tab.id === tabId)?.level;
    writeDocs(
      tabId,
      setNodeNote(docsOf(tabId), ref, note, notes.heading, [], titleDepth(level) + 1)
    );
  }

  function unshare() {
    if (!owner) return;
    writeDocs(owner.id, unshareNote(docsOf(owner.id), ref));
    setDraft('');
  }

  function attach(key: string) {
    const chosen = others[Number(key)];
    if (!chosen) return;
    if (owner) writeDocs(owner.id, unshareNote(docsOf(owner.id), ref));
    writeDocs(chosen.tabId, shareNote(docsOf(chosen.tabId), chosen.item.entries[0], ref));
    setDraft(chosen.item.note);
  }

  /** Gives the shape a new shared id, or that of a component drawn on other pages. */
  function share(id = sharedIdFor(name, useMermaidStore.getState().tabs)) {
    const docs = docsOf(activeId);
    const named = giveNoteId(docs, name, id);
    if (named !== docs) writeDocs(activeId, named);
    onShare(id);
  }

  const page = (tabId: string) => pageNames.get(tabId) ?? '';

  return (
    <aside
      aria-label={notes.label(name)}
      // Clicks here must not reach the drawing, which would take the selection away.
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => event.stopPropagation()}
      className="absolute top-2 left-2 z-10 flex max-h-[55%] w-72 max-w-[calc(100%-1rem)] flex-col gap-2 overflow-y-auto rounded-xl border bg-popover p-2 text-xs shadow-lg"
    >
      <label className="flex flex-col gap-1">
        <span className="flex items-center gap-1.5 font-medium">
          <NotebookPen className="size-3.5 text-muted-foreground" />
          <span className="truncate">{notes.label(name)}</span>
        </span>
        <textarea
          value={draft}
          rows={3}
          placeholder={notes.placeholder}
          onChange={(event) => write(event.target.value)}
          className="field-sizing-content max-h-40 min-h-14 resize-none rounded-md border bg-background px-2 py-1.5 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/50 md:text-xs"
        />
      </label>
      <p className="flex items-center gap-1 text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">
          {isShared ? notes.sharedId : notes.pageId}{' '}
          <code className="rounded bg-muted px-1 text-foreground">{node.id}</code>
        </span>
        {!isShared && (
          <Button
            size="sm"
            variant="outline"
            className={SMALL}
            title={notes.shareHint}
            onClick={() => share()}
          >
            <Link2 />
            {notes.share}
          </Button>
        )}
      </p>
      {!isShared && linkable.length > 0 && (
        <BarSelect
          label={notes.link}
          value=""
          className="w-full"
          options={[
            ['', notes.link],
            ...linkable.map(
              (item) =>
                [
                  item.id,
                  `${item.name} (${item.id}) · ${item.places.map((place) => page(place.tabId)).join(', ')}`,
                ] as const
            ),
          ]}
          onChange={(id) => id && share(id)}
        />
      )}
      {(found.sharedWith.length > 0 || (owner && owner.id !== activeId)) && (
        <p className="flex items-center gap-1 text-muted-foreground">
          <span className="min-w-0 flex-1">
            {[
              found.sharedWith.length > 0 && notes.sharedWith(found.sharedWith.join(', ')),
              owner && owner.id !== activeId && notes.savedOn(page(owner.id)),
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          {found.sharedWith.length > 0 && (
            <Button size="sm" variant="ghost" className={SMALL} onClick={unshare}>
              <Unlink />
              {notes.unshare}
            </Button>
          )}
        </p>
      )}
      {others.length > 0 && (
        <BarSelect
          label={notes.useExisting}
          value=""
          className="w-full"
          options={[
            ['', notes.useExisting],
            ...others.map(
              ({ item }, index) =>
                [
                  String(index),
                  `${item.entries.map((entry) => entry.name).join(', ')}: ${item.note}`,
                ] as const
            ),
          ]}
          onChange={attach}
        />
      )}
      {elsewhere.length > 0 && (
        <section className="flex flex-wrap items-center gap-1">
          <h3 className="font-medium text-muted-foreground">{notes.alsoOn}</h3>
          {elsewhere.map((place) => (
            <Button
              key={place.tabId}
              size="sm"
              variant="outline"
              className={SMALL}
              title={notes.openPage(page(place.tabId))}
              onClick={() => selectTab(place.tabId)}
            >
              {page(place.tabId)}
            </Button>
          ))}
        </section>
      )}
      {mentions.length > 0 && (
        <section className="flex flex-col gap-1">
          <h3 className="font-medium text-muted-foreground">{notes.mentions}</h3>
          {mentions.map((mention, index) => (
            <button
              key={index}
              type="button"
              title={notes.show}
              onClick={() => {
                if (mention.tabId !== activeId) selectTab(mention.tabId);
                showInDocs(mention.text);
              }}
              className="rounded-md border-l-2 border-primary/40 bg-muted/50 px-2 py-1 text-left hover:bg-muted"
            >
              {mention.tabId !== activeId && (
                <span className="block font-medium text-muted-foreground">
                  {notes.onPage(page(mention.tabId))}
                </span>
              )}
              <span className="line-clamp-3">{mention.text}</span>
            </button>
          ))}
        </section>
      )}
    </aside>
  );
}
