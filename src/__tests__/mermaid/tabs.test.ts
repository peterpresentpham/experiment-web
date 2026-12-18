// @vitest-environment jsdom
import { fromDocument, toDocument } from 'src/services/mermaid/document';
import { isUntouched, selectActiveTab, useMermaidStore } from 'src/states/mermaid.state';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// The store takes `localStorage` as it loads, and this environment has none of its own.
vi.hoisted(() => {
  const items = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
    clear: () => items.clear(),
  });
});

const state = () => useMermaidStore.getState();
const active = () => selectActiveTab(state());

describe('tabs', () => {
  beforeEach(() => {
    localStorage.clear();
    useMermaidStore.setState(useMermaidStore.getInitialState(), true);
  });

  it('keeps the diagram saved before there were tabs', async () => {
    localStorage.setItem(
      'experiment.mermaid',
      JSON.stringify({ state: { code: 'flowchart TD\n    a\n', codeWidth: 300 }, version: 1 })
    );
    await useMermaidStore.persist.rehydrate();
    expect(state().tabs).toEqual([{ id: '1', name: null, code: 'flowchart TD\n    a\n' }]);
    expect(state().codeWidth).toBe(300);
  });

  it('replaces every page when a project is opened', () => {
    state().fn.setCode('one');
    state().fn.addTabs([{ name: 'B', code: 'two' }]);
    state().fn.replaceTabs([
      { name: 'X', code: 'x' },
      { name: 'Y', code: 'y' },
    ]);
    expect(state().tabs).toEqual([
      { id: '1', name: 'X', code: 'x' },
      { id: '2', name: 'Y', code: 'y' },
    ]);
    expect(active().name).toBe('X');
    expect(state().history).toEqual({});
  });

  it('keeps docs with their page, apart from the undo of the code', () => {
    state().fn.setCode('one');
    state().fn.setDocs('1', 'ghi chú');
    state().fn.undo();
    expect(active()).toEqual({ id: '1', name: null, code: null, docs: 'ghi chú' });
    expect(isUntouched(state().tabs)).toBe(false);
    state().fn.setDocs('1', ' \n');
    expect(active()).not.toHaveProperty('docs');
  });

  it('keeps an undo history per tab', () => {
    state().fn.setCode('one');
    state().fn.addTabs([{ name: 'B', code: 'two' }]);
    state().fn.setCode('two changed');
    state().fn.undo();
    expect(active().code).toBe('two');
    state().fn.selectTab('1');
    state().fn.undo();
    expect(active().code).toBeNull();
  });

  it('adds at the end or next to the open tab, moves and removes, never leaving none', () => {
    state().fn.addTabs([{ name: 'C', code: 'c' }]);
    state().fn.selectTab('1');
    state().fn.addTabs([{ name: 'B', code: 'b' }], 'next');
    expect(state().tabs.map((tab) => tab.id)).toEqual(['1', '3', '2']);
    state().fn.moveTab('2', 0);
    expect(state().tabs.map((tab) => tab.id)).toEqual(['2', '1', '3']);
    state().fn.removeTab('3');
    expect(active().id).toBe('1');
    state().fn.removeTab('1');
    state().fn.removeTab('2');
    expect(state().tabs).toHaveLength(1);
    expect(active().code).toBeNull();
  });
});

describe('document file', () => {
  const pages = [
    { name: 'IAM', code: 'flowchart TD\n    a["```x```"] --> b\n' },
    { name: 'Region và AZ', code: 'sequenceDiagram\n\n    A->>B: hi\n' },
  ];

  it('writes every page and reads them back', () => {
    const text = toDocument(pages);
    expect(text).toContain('## IAM\n\n````mermaid\n');
    expect(fromDocument(text, 'x')).toEqual(pages);
  });

  it('reads plain diagram files and other Markdown', () => {
    expect(fromDocument('flowchart TD\r\n    a\r\n', 'notes')).toEqual([
      { name: 'notes', code: 'flowchart TD\r\n    a\r\n' },
    ]);
    expect(fromDocument('intro\n\n~~~mermaid\ngantt\n~~~\n', 'doc')).toEqual([
      { name: 'doc 1', code: 'gantt\n', docs: 'intro' },
    ]);
    expect(fromDocument('  \n', 'empty')).toEqual([]);
  });
});
