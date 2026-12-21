import { TSavedCopy } from 'src/services/mermaid/save-state';
import { TMermaidTab, TPageLevel } from 'src/types/mermaid.type';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  branchEnd,
  indentBranch,
  moveBranch,
  placeAtTop,
  placeBranch,
  removePage,
  TPlace,
  withFittedLevels,
} from 'src/services/mermaid/page-outline';
import { immer } from 'zustand/middleware/immer';

const HISTORY_LIMIT = 100;
/** Keystrokes closer together than this undo as one step. */
const TYPING_PAUSE_MS = 800;

type TCode = TMermaidTab['code'];
type THistory = { past: TCode[]; future: TCode[] };
export type TSidePanel = 'code' | 'docs';
type TNewTab = Omit<TMermaidTab, 'id'>;

type TMermaidStateType = {
  tabs: TMermaidTab[];
  activeId: string;
  /** Undo history of each tab, by tab id. */
  history: Record<string, THistory>;
  typedAt: number;
  /** Width of the code panel in pixels, on wide screens; `null` is the default. */
  codeWidth: number | null;
  /** What the panel next to the diagram shows. */
  sidePanel: TSidePanel;
  /** Counts the times all pages were replaced, as their ids then start over. */
  revision: number;
  /** Groups are drawn as areas around their members, or else as they are written: nodes. */
  groupAreas: boolean;
  /** The file these pages were last opened from or downloaded to, when it cannot be written. */
  savedCopy: TSavedCopy | null;
  /** Counts the docs written from outside their editor, which then opens them again. */
  docsRevision: number;
  /** Text of the docs to scroll to and select once they are shown. */
  docsTarget: string | null;
  fn: {
    /** `setCode`, `undo` and `redo` act on the open tab. */
    setCode: (code: TCode, source?: 'typing' | 'action') => void;
    /** Docs keep no history here: their editor has its own undo. */
    setDocs: (id: string, docs: string) => void;
    /** Docs written from outside their editor, such as a shape's note. */
    writeDocs: (id: string, docs: string) => void;
    /** Opens the docs at the given text. */
    showInDocs: (text: string) => void;
    clearDocsTarget: () => void;
    undo: () => void;
    redo: () => void;
    /** Adds tabs at the end, or next to the open one, and opens the first of them. */
    addTabs: (tabs: TNewTab[], place?: 'end' | 'next') => void;
    /** Replaces every page, as when a project file is opened. */
    replaceTabs: (tabs: TNewTab[]) => void;
    selectTab: (id: string) => void;
    renameTab: (id: string, name: string) => void;
    /** Moves a page, with the pages under it, to where the page at `index` is. */
    moveTab: (id: string, index: number) => void;
    /** Puts a page, with the pages under it, one level under the page before it, or back up. */
    indentTab: (id: string, step: 1 | -1) => void;
    /** Puts a page, with the pages under it, next to or inside another; `null` for the top. */
    placeTab: (id: string, targetId: string | null, place: TPlace) => void;
    /** Adds a page as the last page under another, and opens it. */
    addSubTab: (parentId: string, tab: TNewTab) => void;
    removeTab: (id: string) => void;
    setCodeWidth: (width: number | null) => void;
    setSidePanel: (panel: TSidePanel) => void;
    setGroupAreas: (isOn: boolean) => void;
    setSavedCopy: (copy: TSavedCopy | null) => void;
  };
};

const FIRST_TAB: TMermaidTab = { id: '1', name: null, code: null };

export const selectActiveTab = (state: TMermaidStateType) =>
  state.tabs.find((tab) => tab.id === state.activeId) ?? state.tabs[0];

function nextId(tabs: TMermaidTab[]) {
  return Math.max(0, ...tabs.map((tab) => Number(tab.id))) + 1;
}

export const useMermaidStore = create<
  TMermaidStateType,
  [['zustand/persist', unknown], ['zustand/immer', unknown]]
>(
  persist(
    immer((set) => ({
      tabs: [FIRST_TAB],
      activeId: FIRST_TAB.id,
      history: {},
      typedAt: 0,
      codeWidth: null,
      sidePanel: 'code',
      revision: 0,
      groupAreas: true,
      savedCopy: null,
      docsRevision: 0,
      docsTarget: null,
      fn: {
        setCode: (code, source = 'action') => {
          set((state) => {
            const tab = selectActiveTab(state);
            if (code === tab.code) return;
            const history = (state.history[tab.id] ??= { past: [], future: [] });
            const now = Date.now();
            const merged = source == 'typing' && now - state.typedAt < TYPING_PAUSE_MS;
            if (!merged) history.past = [...history.past, tab.code].slice(-HISTORY_LIMIT);
            history.future = [];
            state.typedAt = source == 'typing' ? now : 0;
            tab.code = code;
          });
        },
        setDocs: (id, docs) => {
          set((state) => {
            const tab = state.tabs.find((item) => item.id === id);
            if (!tab) return;
            if (docs.trim()) tab.docs = docs;
            else delete tab.docs;
          });
        },
        writeDocs: (id, docs) => {
          set((state) => {
            const tab = state.tabs.find((item) => item.id === id);
            if (!tab) return;
            if (docs.trim()) tab.docs = docs;
            else delete tab.docs;
            state.docsRevision++;
          });
        },
        showInDocs: (text) => {
          set((state) => {
            state.sidePanel = 'docs';
            state.docsTarget = text;
          });
        },
        clearDocsTarget: () => {
          set((state) => {
            state.docsTarget = null;
          });
        },
        undo: () => {
          set((state) => {
            const tab = selectActiveTab(state);
            const history = state.history[tab.id];
            if (!history?.past.length) return;
            history.future.push(tab.code);
            tab.code = history.past.pop()!;
            state.typedAt = 0;
          });
        },
        redo: () => {
          set((state) => {
            const tab = selectActiveTab(state);
            const history = state.history[tab.id];
            if (!history?.future.length) return;
            history.past.push(tab.code);
            tab.code = history.future.pop()!;
            state.typedAt = 0;
          });
        },
        addTabs: (tabs, place = 'end') => {
          set((state) => {
            if (tabs.length === 0) return;
            const first = nextId(state.tabs);
            const added = tabs.map((tab, index) => ({ ...tab, id: `${first + index}` }));
            const open = state.tabs.findIndex((tab) => tab.id === state.activeId);
            // Next to the open page means after the pages under it too.
            const at = place === 'next' ? branchEnd(state.tabs, open) : state.tabs.length;
            state.tabs = withFittedLevels([
              ...state.tabs.slice(0, at),
              ...added,
              ...state.tabs.slice(at),
            ]);
            state.activeId = added[0].id;
            state.typedAt = 0;
          });
        },
        replaceTabs: (tabs) => {
          set((state) => {
            if (tabs.length === 0) return;
            state.tabs = withFittedLevels(
              tabs.map((tab, index) => ({ ...tab, id: `${index + 1}` }))
            );
            state.activeId = '1';
            state.revision++;
            state.history = {};
            state.typedAt = 0;
          });
        },
        selectTab: (id) => {
          set((state) => {
            if (!state.tabs.some((tab) => tab.id === id)) return;
            state.activeId = id;
            state.typedAt = 0;
          });
        },
        renameTab: (id, name) => {
          set((state) => {
            const tab = state.tabs.find((item) => item.id === id);
            if (tab && name.trim()) tab.name = name.trim();
          });
        },
        moveTab: (id, index) => {
          set((state) => {
            state.tabs = moveBranch(state.tabs, id, index);
          });
        },
        placeTab: (id, targetId, place) => {
          set((state) => {
            const moved = targetId
              ? placeBranch(state.tabs, id, targetId, place)
              : placeAtTop(state.tabs, id);
            if (!moved) return;
            state.tabs = moved;
            state.docsRevision++;
          });
        },
        addSubTab: (parentId, tab) => {
          set((state) => {
            const parent = state.tabs.findIndex((item) => item.id === parentId);
            if (parent < 0) return;
            const level = Math.min(2, (state.tabs[parent].level ?? 0) + 1) as TPageLevel;
            const id = `${nextId(state.tabs)}`;
            const at = branchEnd(state.tabs, parent);
            state.tabs.splice(at, 0, { ...tab, id, level });
            state.tabs = withFittedLevels(state.tabs);
            state.activeId = id;
            state.typedAt = 0;
          });
        },
        indentTab: (id, step) => {
          set((state) => {
            const moved = indentBranch(state.tabs, id, step);
            if (!moved) return;
            state.tabs = moved;
            // The docs of the moved pages changed outside their editor.
            state.docsRevision++;
          });
        },
        removeTab: (id) => {
          set((state) => {
            const index = state.tabs.findIndex((tab) => tab.id === id);
            if (index < 0) return;
            const fresh = `${nextId(state.tabs)}`;
            // The pages under it move up a level.
            state.tabs = removePage(state.tabs, id);
            delete state.history[id];
            // The editor always has a page to show.
            if (state.tabs.length === 0) state.tabs.push({ id: fresh, name: null, code: null });
            if (state.activeId === id) {
              state.activeId = state.tabs[Math.min(index, state.tabs.length - 1)].id;
            }
            state.typedAt = 0;
          });
        },
        setCodeWidth: (width) => {
          set((state) => {
            state.codeWidth = width;
          });
        },
        setSidePanel: (panel) => {
          set((state) => {
            state.sidePanel = panel;
          });
        },
        setGroupAreas: (isOn) => {
          set((state) => {
            state.groupAreas = isOn;
          });
        },
        setSavedCopy: (copy) => {
          set((state) => {
            state.savedCopy = copy;
          });
        },
      },
    })),
    {
      name: 'experiment.mermaid',
      version: 2,
      // Version 1 held a single diagram, which becomes the first tab.
      migrate(persisted, version) {
        if (version >= 2) return persisted;
        const { code = null, codeWidth = null } = (persisted ?? {}) as {
          code?: TCode;
          codeWidth?: number | null;
        };
        return { tabs: [{ ...FIRST_TAB, code }], activeId: FIRST_TAB.id, codeWidth };
      },
      // The undo history is not saved: it starts over on each visit.
      partialize: ({ tabs, activeId, codeWidth, sidePanel, groupAreas, savedCopy }) => ({
        tabs,
        activeId,
        codeWidth,
        sidePanel,
        groupAreas,
        savedCopy,
      }),
    }
  )
);
