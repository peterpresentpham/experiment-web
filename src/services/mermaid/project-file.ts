/**
 * A project is one Markdown file the editor keeps open and writes to, as diagram editors do. It
 * relies on the File System Access API, which only Chromium browsers have.
 */
export type TFileHandle = {
  name: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
    abort: () => Promise<void>;
  }>;
  queryPermission: (options: { mode: 'readwrite' }) => Promise<PermissionState>;
  requestPermission: (options: { mode: 'readwrite' }) => Promise<PermissionState>;
};

type TPickerOptions = {
  types: { description: string; accept: Record<string, string[]> }[];
  suggestedName?: string;
  mode?: 'readwrite';
};

type TPickerWindow = Window & {
  showOpenFilePicker?: (options: TPickerOptions) => Promise<TFileHandle[]>;
  showSaveFilePicker?: (options: TPickerOptions) => Promise<TFileHandle>;
};

const READ_WRITE = { mode: 'readwrite' } as const;

export function isProjectFileSupported() {
  const target = window as TPickerWindow;
  return !!target.showOpenFilePicker && !!target.showSaveFilePicker && 'indexedDB' in window;
}

const accept = (description: string): TPickerOptions['types'] => [
  { description, accept: { 'text/markdown': ['.md'] } },
];

/** Picking can be cancelled, which is not a failure. */
async function pick<T>(run: () => Promise<T>) {
  try {
    return await run();
  } catch (reason) {
    if (reason instanceof DOMException && reason.name == 'AbortError') return null;
    throw reason;
  }
}

export function pickProjectToOpen(description: string) {
  return pick(async () => {
    const [handle] = await (window as TPickerWindow).showOpenFilePicker!({
      types: accept(description),
      ...READ_WRITE,
    });
    return handle ?? null;
  });
}

export function pickProjectToSave(description: string, suggestedName: string) {
  return pick(() =>
    (window as TPickerWindow).showSaveFilePicker!({
      types: accept(description),
      suggestedName,
      ...READ_WRITE,
    })
  );
}

/** A browser that never answers must not hold up every later save. */
const ANSWER_MS = 10_000;

function withTimeout<T>(work: Promise<T>, onTimeout?: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      onTimeout?.();
      reject(new Error('The browser did not answer'));
    }, ANSWER_MS);
  });
  return Promise.race([work, limit]).finally(() => clearTimeout(timer));
}

export function writeProject(handle: TFileHandle, content: string) {
  let isLate = false;
  async function write() {
    const writable = await handle.createWritable();
    // Nothing reaches the file before `close`, so a late write can still be dropped.
    if (!isLate) await writable.write(content);
    if (isLate) return writable.abort();
    await writable.close();
  }
  return withTimeout(write(), () => (isLate = true));
}

/**
 * What to do when the file may have been changed elsewhere, such as by the editor on another site:
 * each keeps its own copy of the pages. `written` is what this editor last read or wrote, if known.
 */
export function syncStep(file: string, written: string | null, editor: string) {
  if (file === written || file === editor) return 'none';
  // Nothing was edited here since, so the file is simply newer.
  return editor === written ? 'load' : 'conflict';
}

export const hasProjectAccess = async (handle: TFileHandle) =>
  (await handle.queryPermission(READ_WRITE)) == 'granted';

export const requestProjectAccess = async (handle: TFileHandle) =>
  (await handle.requestPermission(READ_WRITE)) == 'granted';

// The handle is remembered across visits, so the same file is open again after a reload.
const DB_NAME = 'experiment.mermaid';
const STORE = 'handles';
const KEY = 'project';
const WRITTEN_KEY = 'written';

function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>
) {
  const db = await database();
  try {
    return await new Promise<T>((resolve, reject) => {
      const request = run(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export const rememberProject = (handle: TFileHandle) =>
  withStore('readwrite', (store) => store.put(handle, KEY));

export const recallProject = async () =>
  ((await withStore('readonly', (store) => store.get(KEY))) as TFileHandle | undefined) ?? null;

// So is what the editor last wrote, which tells its own writing from changes made elsewhere.
export const rememberWritten = (content: string) =>
  withStore('readwrite', (store) => store.put(content, WRITTEN_KEY));

export const recallWritten = async () =>
  ((await withStore('readonly', (store) => store.get(WRITTEN_KEY))) as string | undefined) ?? null;

/** Content of the file, or null when it cannot be read, such as after it was moved. */
export async function readProject(handle: TFileHandle) {
  try {
    return await withTimeout(handle.getFile().then((file) => file.text()));
  } catch {
    return null;
  }
}
