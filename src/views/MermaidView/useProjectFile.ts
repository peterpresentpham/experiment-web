'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { toDocument } from 'src/services/mermaid/document';
import {
  hasProjectAccess,
  isProjectFileSupported,
  pickProjectToOpen,
  pickProjectToSave,
  readProject,
  recallProject,
  recallWritten,
  rememberProject,
  rememberWritten,
  requestProjectAccess,
  syncStep,
  TFileHandle,
  writeProject,
} from 'src/services/mermaid/project-file';
import { useMermaidStore } from 'src/states/mermaid.state';
import useProjectPages, { MAX_FILE_BYTES } from './useProjectPages';

/** Edits closer together than this are written as one. */
const SAVE_DELAY_MS = 600;

const noopSubscribe = () => () => {};

export type TProjectStatus = 'saved' | 'saving' | 'needsAccess' | 'conflict';

const normalize = (value: string) => value.replace(/\r\n?/g, '\n').trim();

/** The open project file: opened or created once, then every edit is written straight into it. */
export default function useProjectFile() {
  const text = useMessages(mermaidMessages);
  const tabs = useMermaidStore((state) => state.tabs);
  // Server and first paint assume no support, so the page hydrates the same everywhere.
  const isSupported = useSyncExternalStore(noopSubscribe, isProjectFileSupported, () => false);
  const [handle, setHandle] = useState<TFileHandle | null>(null);
  const [status, setStatus] = useState<TProjectStatus>('saved');
  const { contentOf, currentContent, pagesIn, show } = useProjectPages();
  /** What the file held when the editor last read or wrote it. */
  const written = useRef<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());

  /** Takes over the version in the file. */
  const load = useCallback(
    (raw: string, fileName: string) => {
      if (!show(raw, fileName)) return false;
      written.current = raw;
      void rememberWritten(raw).catch(() => {});
      return true;
    },
    [show]
  );

  /** Picks up changes made to the file elsewhere, or asks when there are edits here as well. */
  const sync = useCallback(
    (target: TFileHandle) => {
      queue.current = queue.current.then(async () => {
        const onDisk = await readProject(target);
        if (onDisk === null) return;
        const step = syncStep(onDisk, written.current, currentContent());
        if (step == 'none') return;
        if (step == 'load' && load(onDisk, target.name)) {
          toast.success(text.pages.project.reloaded(target.name));
        } else setStatus('conflict');
      });
      return queue.current;
    },
    [currentContent, load, text]
  );

  const write = useCallback(
    (target: TFileHandle, content: string, isForced = false) => {
      // One write at a time, so an older one cannot land after a newer one.
      queue.current = queue.current.then(async () => {
        if (content === written.current && !isForced) return;
        const onDisk = await readProject(target);
        if (!isForced && onDisk !== null && syncStep(onDisk, written.current, content) != 'none') {
          return setStatus('conflict');
        }
        setStatus('saving');
        try {
          await writeProject(target, content);
          written.current = content;
          setStatus('saved');
          await rememberWritten(content).catch(() => {});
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
        written.current = await recallWritten();
        // The pages kept by the browser may be older than the file.
        if (await hasProjectAccess(recalled)) await sync(recalled);
        else setStatus('needsAccess');
        setHandle(recalled);
      })
      .catch(() => {});
    // Once per visit: a change of language must not read it again.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isPaused = status == 'needsAccess' || status == 'conflict';

  // Each edit is written into the file once typing pauses.
  useEffect(() => {
    if (!handle || isPaused) return;
    const content = contentOf(tabs);
    const timer = setTimeout(() => void write(handle, content), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [tabs, handle, isPaused, contentOf, write]);

  // Changes made elsewhere show up on coming back, before more edits are made on an old version.
  useEffect(() => {
    if (!handle || isPaused) return;
    function check() {
      if (document.visibilityState == 'visible') void sync(handle!);
    }
    window.addEventListener('focus', check);
    document.addEventListener('visibilitychange', check);
    return () => {
      window.removeEventListener('focus', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, [handle, isPaused, sync]);

  async function link(next: TFileHandle) {
    setHandle(next);
    setStatus('saved');
    await rememberProject(next).catch(() => {});
  }

  async function open() {
    const picked = await pickProjectToOpen(text.pages.project.fileType);
    if (!picked) return;
    const file = await picked.getFile();
    const raw = file.size > MAX_FILE_BYTES ? null : await file.text();
    const pages = raw === null ? null : pagesIn(raw, file.name);
    if (raw === null || !pages) return void toast.error(text.pages.nothingFound);

    const current = useMermaidStore.getState().tabs;
    const hasWork = current.some(
      (tab) => !!tab.docs || (tab.code !== null && tab.code !== text.templates.code.blank)
    );
    if (hasWork && !handle && !window.confirm(text.pages.project.replaceWork)) return;
    // Saving writes the file anew, with the docs of each page under its diagram.
    if (raw.trim() && normalize(toDocument(pages)) !== normalize(raw)) {
      if (!window.confirm(text.pages.project.rewriteNote)) return;
    }

    load(raw, file.name);
    await link(picked);
    toast.success(text.pages.opened(pages.length));
  }

  async function saveAs() {
    const picked = await pickProjectToSave(
      text.pages.project.fileType,
      `${text.pages.fileName}.md`
    );
    if (!picked) return;
    const content = currentContent();
    // Picking a file that exists already asked whether to replace it.
    written.current = content;
    await link(picked);
    await write(picked, content, true);
  }

  /** Ends a conflict with the version in the file. */
  async function takeFile() {
    const raw = handle && (await readProject(handle));
    if (!handle || !raw || !load(raw, handle.name)) {
      return void toast.error(text.pages.nothingFound);
    }
    setStatus('saved');
  }

  /** Ends a conflict with the version in the editor. */
  async function keepEditor() {
    if (handle) await write(handle, currentContent(), true);
  }

  async function grant() {
    if (!handle || !(await requestProjectAccess(handle))) return;
    setStatus('saved');
    await sync(handle);
  }

  return {
    isSupported,
    name: handle?.name ?? null,
    status,
    open,
    saveAs,
    grant,
    takeFile,
    keepEditor,
  };
}
