import { TSavedCopy } from 'src/services/mermaid/save-state';
import { TMermaidTab } from 'src/types/mermaid.type';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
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
  fn: {
    /** `setCode`, `undo` and `redo` act on the open tab. */
    setCode: (code: TCode, source?: 'typing' | 'action') => void;
    /** Docs keep no history here: their editor has its own undo. */
    setDocs: (id: string, docs: string) => void;
    undo: () => void;
    redo: () => void;
    /** Adds tabs at the end, or next to the open one, and opens the first of them. */
    addTabs: (tabs: TNewTab[], place?: 'end' | 'next') => void;
    /** Replaces every page, as when a project file is opened. */
    replaceTabs: (tabs: TNewTab[]) => void;
    selectTab: (id: string) => void;
    renameTab: (id: string, name: string) => void;
    moveTab: (id: string, index: number) => void;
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
            state.tabs.splice(place === 'next' ? open + 1 : state.tabs.length, 0, ...added);
            state.activeId = added[0].id;
            state.typedAt = 0;
          });
        },
        replaceTabs: (tabs) => {
          set((state) => {
            if (tabs.length === 0) return;
            state.tabs = tabs.map((tab, index) => ({ ...tab, id: `${index + 1}` }));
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
            const from = state.tabs.findIndex((tab) => tab.id === id);
            if (from < 0) return;
            const [tab] = state.tabs.splice(from, 1);
            state.tabs.splice(index, 0, tab);
          });
        },
        removeTab: (id) => {
          set((state) => {
            const index = state.tabs.findIndex((tab) => tab.id === id);
            if (index < 0) return;
            const fresh = `${nextId(state.tabs)}`;
            state.tabs.splice(index, 1);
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
