import { describe, expect, it, vi } from 'vitest';
import { TFileHandle, writeProject } from 'src/services/mermaid/project-file';
import { fingerprint, saveStateOf, TSavedCopy } from 'src/services/mermaid/save-state';

const copyOf = (content: string, how: TSavedCopy['how'] = 'opened'): TSavedCopy => ({
  name: 'so-do.md',
  how,
  mark: fingerprint(content),
});

describe('save state without a file to write to', () => {
  it('says nothing about pages without work', () => {
    expect(saveStateOf({ content: 'x', hasWork: false, project: null, copy: null })).toEqual({
      state: 'empty',
      isUnsaved: false,
    });
  });

  it('is unsaved until a copy is downloaded, and again after an edit', () => {
    const base = { hasWork: true, project: null };
    expect(saveStateOf({ ...base, content: 'a', copy: null }).state).toBe('unsaved');
    const copy = copyOf('a', 'downloaded');
    expect(saveStateOf({ ...base, content: 'a', copy })).toEqual({
      state: 'downloaded',
      isUnsaved: false,
    });
    expect(saveStateOf({ ...base, content: 'b', copy }).isUnsaved).toBe(true);
  });

  it('is clean again when an edit of an opened file is taken back', () => {
    const base = { hasWork: true, project: null, copy: copyOf('a') };
    expect(saveStateOf({ ...base, content: 'ab' }).state).toBe('unsaved');
    expect(saveStateOf({ ...base, content: 'a' }).state).toBe('opened');
  });

  it('counts clearing an opened file as a change', () => {
    const copy = copyOf('a');
    expect(saveStateOf({ content: '', hasWork: false, project: null, copy }).isUnsaved).toBe(true);
  });
});

describe('save state with a project file', () => {
  const base = { hasWork: true, copy: null };

  it('is saved only when the file holds what is shown', () => {
    const project = { phase: 'idle', written: 'a' } as const;
    expect(saveStateOf({ ...base, content: 'a', project })).toEqual({
      state: 'saved',
      isUnsaved: false,
    });
    expect(saveStateOf({ ...base, content: 'b', project })).toEqual({
      state: 'saving',
      isUnsaved: true,
    });
  });

  it.each(['failed', 'needsAccess', 'conflict'] as const)('never hides "%s"', (phase) => {
    const project = { phase, written: 'a' };
    expect(saveStateOf({ ...base, content: 'b', project })).toEqual({
      state: phase,
      isUnsaved: true,
    });
  });
});

describe('fingerprint', () => {
  it('tells texts apart and is stable', () => {
    expect(fingerprint('sơ đồ')).toBe(fingerprint('sơ đồ'));
    expect(fingerprint('ab')).not.toBe(fingerprint('ba'));
    expect(fingerprint('')).not.toBe(fingerprint(' '));
  });
});

describe('writing the project file', () => {
  it('gives up on a write that never ends, and drops it if it comes back', async () => {
    vi.useFakeTimers();
    const writable = { write: vi.fn(), close: vi.fn(), abort: vi.fn(async () => {}) };
    let answer = (_: typeof writable) => {};
    const createWritable = () => new Promise<typeof writable>((resolve) => (answer = resolve));
    const result = writeProject({ createWritable } as unknown as TFileHandle, 'old').catch(
      () => 'failed'
    );
    await vi.advanceTimersByTimeAsync(60_000);
    expect(await result).toBe('failed');
    answer(writable);
    await vi.advanceTimersByTimeAsync(0);
    expect(writable.write).not.toHaveBeenCalled();
    expect(writable.abort).toHaveBeenCalled();
    vi.useRealTimers();
  });
});
