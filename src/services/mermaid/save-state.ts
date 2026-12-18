/** Whether the pages are in a file on the computer. The browser's own copy does not count. */

export type TSavePhase = 'idle' | 'saving' | 'failed' | 'needsAccess' | 'conflict';

/** A file the editor opened or downloaded but cannot write to. */
export type TSavedCopy = {
  name: string;
  how: 'opened' | 'downloaded';
  /** `fingerprint` of the pages at that time. */
  mark: string;
};

export type TSaveState =
  | 'empty'
  | 'unsaved'
  | 'opened'
  | 'downloaded'
  | 'saving'
  | 'saved'
  | 'failed'
  | 'needsAccess'
  | 'conflict';

/** Stands for a text in storage, where the text itself would take its room a second time. */
export function fingerprint(text: string) {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let index = 0; index < text.length; index++) {
    const code = text.charCodeAt(index);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${text.length}-${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}`;
}

type TInput = {
  /** The open pages, as they would be written to a file. */
  content: string;
  /** False for pages nobody has put anything on. */
  hasWork: boolean;
  /** The file edits are written into; `written` is what it held when last read or written. */
  project: { phase: TSavePhase; written: string | null } | null;
  copy: TSavedCopy | null;
};

export function saveStateOf({ content, hasWork, project, copy }: TInput): {
  state: TSaveState;
  isUnsaved: boolean;
} {
  if (project) {
    const isUnsaved = content !== project.written;
    if (project.phase != 'idle') return { state: project.phase, isUnsaved };
    // An edit is written a moment later by itself.
    return { state: isUnsaved ? 'saving' : 'saved', isUnsaved };
  }
  if (copy && copy.mark === fingerprint(content)) return { state: copy.how, isUnsaved: false };
  const isUnsaved = hasWork || !!copy;
  return { state: isUnsaved ? 'unsaved' : 'empty', isUnsaved };
}
