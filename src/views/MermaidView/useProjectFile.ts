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
import { TSavePhase } from 'src/services/mermaid/save-state';
import { useMermaidStore } from 'src/states/mermaid.state';
import useProjectPages, { MAX_FILE_BYTES } from './useProjectPages';

/** Edits closer together than this are written as one. */
const SAVE_DELAY_MS = 600;

const noopSubscribe = () => () => {};

const normalize = (value: string) => value.replace(/\r\n?/g, '\n').trim();

/** The open project file: opened or created once, then every edit is written straight into it. */
export default function useProjectFile() {
  const text = useMessages(mermaidMessages);
  const tabs = useMermaidStore((state) => state.tabs);
  // Server and first paint assume no support, so the page hydrates the same everywhere.
  const isSupported = useSyncExternalStore(noopSubscribe, isProjectFileSupported, () => false);
  const [handle, setHandle] = useState<TFileHandle | null>(null);
  const [phase, setPhase] = useState<TSavePhase>('idle');
  /** False until the file of the last visit has been looked up. */
  const [isReady, setIsReady] = useState(false);
  /** Counts the times a conflict has to be decided, so that its dialog opens anew. */
  const [conflicts, setConflicts] = useState(0);
  const { contentOf, currentContent, pagesIn, show } = useProjectPages();
  /** What the file held when the editor last read or wrote it. */
  const written = useRef<string | null>(null);
  const [writtenContent, setWrittenContent] = useState<string | null>(null);
  const queue = useRef<Promise<void>>(Promise.resolve());

  const setWritten = useCallback((content: string | null) => {
    written.current = content;
    setWrittenContent(content);
    if (content !== null) void rememberWritten(content).catch(() => {});
  }, []);

  /** One job at a time, so an older write cannot land after a newer one. */
  const enqueue = useCallback((job: () => Promise<void>) => {
    queue.current = queue.current.then(job).catch(() => {});
    return queue.current;
  }, []);

  const pause = useCallback(() => {
    setPhase('conflict');
    setConflicts((count) => count + 1);
  }, []);

  /** Takes over the version in the file. */
  const load = useCallback(
    (raw: string, fileName: string) => {
      const pages = pagesIn(raw, fileName);
      if (!pages) return false;
      show(pages);
      setWritten(raw);
      return true;
    },
    [pagesIn, show, setWritten]
  );

  /** Picks up changes made to the file elsewhere, or asks when there are edits here as well. */
  const sync = useCallback(
    (target: TFileHandle) =>
      enqueue(async () => {
        const onDisk = await readProject(target);
        if (onDisk === null) {
          if (!(await hasProjectAccess(target))) setPhase('needsAccess');
          return;
        }
        const content = currentContent();
        const step = syncStep(onDisk, written.current, content);
        if (step == 'none') {
          if (onDisk === content) {
            setWritten(content);
            setPhase('idle');
          }
        } else if (step == 'load' && load(onDisk, target.name)) {
          setPhase('idle');
          toast.success(text.pages.project.reloaded(target.name));
        } else pause();
      }),
    [currentContent, enqueue, load, pause, setWritten, text]
  );

  const write = useCallback(
    (target: TFileHandle, content: string, isForced = false) =>
      enqueue(async () => {
        if (content === written.current && !isForced) return setPhase('idle');
        // Browsers take access back while the page is open. Writing would then ask at any moment.
        if (!(await hasProjectAccess(target))) return setPhase('needsAccess');
        const onDisk = await readProject(target);
        if (!isForced && onDisk !== null && syncStep(onDisk, written.current, content) != 'none') {
          return pause();
        }
        setPhase('saving');
        try {
          await writeProject(target, content);
          setWritten(content);
          setPhase('idle');
        } catch {
          setPhase((await hasProjectAccess(target)) ? 'failed' : 'needsAccess');
          // One notice at a time: each edit tries again.
          toast.error(text.pages.project.failed, { id: 'project-failed' });
        }
      }),
    [enqueue, pause, setWritten, text]
  );

  // The file of the last visit is open again; writing waits for access if the browser asks anew.
  useEffect(() => {
    if (!isProjectFileSupported()) return;
    void recallProject()
      .then(async (recalled) => {
        if (!recalled) return;
        const content = await recallWritten();
        written.current = content;
        setWrittenContent(content);
        // The pages kept by the browser may be older than the file.
        if (await hasProjectAccess(recalled)) await sync(recalled);
        else setPhase('needsAccess');
        setHandle(recalled);
      })
      .catch(() => {})
      .finally(() => setIsReady(true));
    // Once per visit: a change of language must not read it again.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const isPaused = phase == 'needsAccess' || phase == 'conflict';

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
    setPhase('idle');
    // From now on this file tells what is saved.
    useMermaidStore.getState().fn.setSavedCopy(null);
    await rememberProject(next).catch(() => {});
  }

  /** `canReplace` is asked once a file with pages is picked, `canRewrite` if its text would change. */
  async function open(canReplace: () => Promise<boolean>, canRewrite: () => Promise<boolean>) {
    const picked = await pickProjectToOpen(text.pages.project.fileType);
    if (!picked) return;
    const file = await picked.getFile();
    const raw = file.size > MAX_FILE_BYTES ? null : await file.text();
    const pages = raw === null ? null : pagesIn(raw, file.name);
    if (raw === null || !pages) return void toast.error(text.pages.nothingFound);

    if (!(await canReplace())) return;
    // Saving writes the file anew, with the docs of each page under its diagram.
    if (raw.trim() && normalize(toDocument(pages)) !== normalize(raw)) {
      if (!(await canRewrite())) return;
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
    // Not saved until it is written. Picking an existing file already asked to replace it.
    setWritten(null);
    await link(picked);
    await write(picked, currentContent(), true);
  }

  /** Ends a conflict with the version in the file. */
  async function takeFile() {
    const raw = handle && (await readProject(handle));
    if (!handle || raw === null || !load(raw, handle.name)) {
      return void toast.error(text.pages.nothingFound);
    }
    setPhase('idle');
  }

  /** Ends a conflict with the version in the editor. */
  async function keepEditor() {
    if (handle) await write(handle, currentContent(), true);
  }

  async function grant() {
    if (!handle || !(await requestProjectAccess(handle))) return;
    setPhase('idle');
    await sync(handle);
  }

  /** Saves right away, or brings up what stands in the way. */
  async function save() {
    if (!handle) return saveAs();
    if (phase == 'needsAccess') return grant();
    if (phase == 'conflict') return setConflicts((count) => count + 1);
    await write(handle, currentContent());
  }

  return {
    isSupported,
    name: handle?.name ?? null,
    phase,
    written: writtenContent,
    isReady,
    conflicts,
    open,
    save,
    saveAs,
    grant,
    takeFile,
    keepEditor,
  };
}
