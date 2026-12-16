'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { fromDocument, toDocument } from 'src/services/mermaid/document';
import {
  hasProjectAccess,
  isProjectFileSupported,
  pickProjectToOpen,
  pickProjectToSave,
  recallProject,
  rememberProject,
  requestProjectAccess,
  TFileHandle,
  writeProject,
} from 'src/services/mermaid/project-file';
import { useMermaidStore } from 'src/states/mermaid.state';
import { pagesOf } from './pagesOf';

const MAX_FILE_BYTES = 2_000_000;
/** Edits closer together than this are written as one. */
const SAVE_DELAY_MS = 600;
const FENCE = /^\s*(`{3,}|~{3,})\s*mermaid\s*$/m;

const noopSubscribe = () => () => {};

export type TProjectStatus = 'saved' | 'saving' | 'needsAccess';

const normalize = (value: string) => value.replace(/\r\n?/g, '\n').trim();

/** The open project file: opened or created once, then every edit is written straight into it. */
export default function useProjectFile() {
  const text = useMessages(mermaidMessages);
  const tabs = useMermaidStore((state) => state.tabs);
  // Server and first paint assume no support, so the page hydrates the same everywhere.
  const isSupported = useSyncExternalStore(noopSubscribe, isProjectFileSupported, () => false);
  const [handle, setHandle] = useState<TFileHandle | null>(null);
  const [status, setStatus] = useState<TProjectStatus>('saved');
  const written = useRef<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const pageNames = useCallback(
    () => ({
      firstName: text.pages.name(1),
      blank: text.templates.code.blank,
      member: text.panel.member,
    }),
    [text]
  );

  const write = useCallback(
    (target: TFileHandle, content: string) => {
      // One write at a time, so an older one cannot land after a newer one.
      queue.current = queue.current.then(async () => {
        if (content === written.current) return;
        setStatus('saving');
        try {
          await writeProject(target, content);
          written.current = content;
          setStatus('saved');
        } catch {
          setStatus('saved');
          toast.error(text.pages.project.failed);
        }
      });
      return queue.current;
    },
    [text]
  );

  // The file of the last visit is open again; writing waits for access if the browser asks anew.
  useEffect(() => {
    if (!isProjectFileSupported()) return;
    void recallProject()
      .then(async (recalled) => {
        if (!recalled) return;
        setHandle(recalled);
        if (!(await hasProjectAccess(recalled))) setStatus('needsAccess');
      })
      .catch(() => {});
  }, []);

  // Each edit is written into the file once typing pauses.
  useEffect(() => {
    if (!handle || status == 'needsAccess') return;
    const content = toDocument(pagesOf(tabs, pageNames()));
    const timer = setTimeout(() => void write(handle, content), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [tabs, handle, status == 'needsAccess', pageNames, write]); // eslint-disable-line react-hooks/exhaustive-deps

  async function link(next: TFileHandle) {
    setHandle(next);
    setStatus('saved');
    await rememberProject(next).catch(() => {});
  }

  async function open() {
    const picked = await pickProjectToOpen(text.pages.project.fileType);
    if (!picked) return;
    const file = await picked.getFile();
    const raw = file.size > MAX_FILE_BYTES ? '' : await file.text();
    if (file.size > MAX_FILE_BYTES || (raw.trim() && !FENCE.test(raw))) {
      return void toast.error(text.pages.nothingFound);
    }
    const name = file.name.replace(/\.[^.]*$/, '');
    const pages = raw.trim()
      ? fromDocument(raw, name)
      : [{ name: text.pages.name(1), code: text.templates.code.blank }];
    if (pages.length === 0) return void toast.error(text.pages.nothingFound);

    const current = useMermaidStore.getState().tabs;
    const hasWork = current.some(
      (tab) => tab.code !== null && tab.code !== text.templates.code.blank
    );
    if (hasWork && !handle && !window.confirm(text.pages.project.replaceWork)) return;
    // Saving rewrites the file as diagrams only, which loses any other text in it.
    if (raw.trim() && normalize(toDocument(pages)) !== normalize(raw)) {
      if (!window.confirm(text.pages.project.rewriteNote)) return;
    }

    written.current = null;
    useMermaidStore.getState().fn.replaceTabs(pages);
    await link(picked);
    toast.success(text.pages.opened(pages.length));
  }

  async function saveAs() {
    const picked = await pickProjectToSave(
      text.pages.project.fileType,
      `${text.pages.fileName}.md`
    );
    if (!picked) return;
    written.current = null;
    await link(picked);
    await write(picked, toDocument(pagesOf(useMermaidStore.getState().tabs, pageNames())));
  }

  async function grant() {
    if (handle && (await requestProjectAccess(handle))) setStatus('saved');
  }

  return { isSupported, name: handle?.name ?? null, status, open, saveAs, grant };
}
