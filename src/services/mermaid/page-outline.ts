import { TMermaidTab } from 'src/types/mermaid.type';
import { fitLevels, MAX_PAGE_LEVEL, shiftHeadings } from './document';

/**
 * Pages form an outline, as the headings of their file do: a page is under the nearest page
 * before it with a lower level. A page and the pages under it move, indent and fold together.
 */

const levelOf = (tab: Pick<TMermaidTab, 'level'>) => tab.level ?? 0;

/** Index past the last page under the page at `index`. */
export function branchEnd(tabs: Pick<TMermaidTab, 'level'>[], index: number) {
  let end = index + 1;
  while (end < tabs.length && levelOf(tabs[end]) > levelOf(tabs[index])) end++;
  return end;
}

/** Whether the page at `index` has pages under it. */
export const hasChildren = (tabs: Pick<TMermaidTab, 'level'>[], index: number) =>
  branchEnd(tabs, index) > index + 1;

/** Writes levels that make an outline back on the pages: none deeper than one under the last. */
export function withFittedLevels<T extends TMermaidTab>(tabs: T[]): T[] {
  const levels = fitLevels(tabs.map(levelOf));
  return tabs.map((tab, index) => {
    if (levels[index] === levelOf(tab)) return tab;
    const { level: _old, ...rest } = tab;
    return (levels[index] ? { ...rest, level: levels[index] } : rest) as T;
  });
}

/**
 * Moves a page with the pages under it to where the page at `index` is: before it when moving
 * back, after it and its own pages when moving on. Nothing moves onto a page of its own branch.
 */
export function moveBranch<T extends TMermaidTab>(tabs: T[], id: string, index: number): T[] {
  const from = tabs.findIndex((tab) => tab.id === id);
  const over = tabs[index];
  if (from < 0 || !over || index === from) return tabs;
  const end = branchEnd(tabs, from);
  if (index > from && index < end) return tabs;
  const branch = tabs.slice(from, end);
  const rest = [...tabs.slice(0, from), ...tabs.slice(end)];
  const at = rest.indexOf(over);
  const to = index > from ? branchEnd(rest, at) : at;
  return withFittedLevels([...rest.slice(0, to), ...branch, ...rest.slice(to)]);
}

/**
 * Puts a page and the pages under it one level under the page before it (`step` 1) or one level
 * up (`step` -1), after the other pages of the page it was under. The headings of their docs
 * follow, so the file still reads as an outline. Null when it cannot go there.
 */
export function indentBranch<T extends TMermaidTab>(tabs: T[], id: string, step: 1 | -1) {
  const from = tabs.findIndex((tab) => tab.id === id);
  if (from < 0) return null;
  const end = branchEnd(tabs, from);
  const level = levelOf(tabs[from]) + step;
  const deepest = Math.max(...tabs.slice(from, end).map(levelOf)) + step;
  const limit = from > 0 ? levelOf(tabs[from - 1]) + 1 : 0;
  if (level < 0 || level > limit || deepest > MAX_PAGE_LEVEL) return null;
  const branch = tabs.slice(from, end).map((tab) => {
    const moved = { ...tab, level: (levelOf(tab) + step) as TMermaidTab['level'] };
    if (tab.docs) moved.docs = shiftHeadings(tab.docs, step);
    return moved;
  });
  // Moved up, it goes after the pages of the page it was under: those after it stay there.
  const parentEnd = step === -1 ? branchEnd(tabs, parentIndex(tabs, from)) : end;
  return withFittedLevels([
    ...tabs.slice(0, from),
    ...tabs.slice(end, parentEnd),
    ...branch,
    ...tabs.slice(parentEnd),
  ]);
}

/** Index of the page a page is under. */
function parentIndex(tabs: Pick<TMermaidTab, 'level'>[], index: number) {
  let at = index - 1;
  while (at >= 0 && levelOf(tabs[at]) >= levelOf(tabs[index])) at--;
  return at;
}

/** Takes a page away. The pages under it move up a level, their docs headings with them. */
export function removePage<T extends TMermaidTab>(tabs: T[], id: string): T[] {
  const index = tabs.findIndex((tab) => tab.id === id);
  if (index < 0) return tabs;
  const end = branchEnd(tabs, index);
  return withFittedLevels(
    tabs.flatMap((tab, at) => {
      if (at === index) return [];
      if (at < index || at >= end) return [tab];
      const moved = { ...tab, level: (levelOf(tab) - 1) as TMermaidTab['level'] };
      if (tab.docs) moved.docs = shiftHeadings(tab.docs, -1);
      return [moved];
    })
  );
}

/**
 * Index of the page one place before (`step` -1) or after (1) a page among the pages under the
 * same page, or -1 when it is the first or the last of them.
 */
export function siblingIndex(tabs: Pick<TMermaidTab, 'id' | 'level'>[], id: string, step: -1 | 1) {
  const from = tabs.findIndex((tab) => tab.id === id);
  if (from < 0) return -1;
  const level = levelOf(tabs[from]);
  if (step === 1) {
    const next = branchEnd(tabs, from);
    return next < tabs.length && levelOf(tabs[next]) === level ? next : -1;
  }
  for (let at = from - 1; at >= 0; at--) {
    if (levelOf(tabs[at]) < level) return -1;
    if (levelOf(tabs[at]) === level) return at;
  }
  return -1;
}

/** Where a page goes next to another: before it, after it and its pages, or as its last page. */
export type TPlace = 'before' | 'after' | 'inside';

/**
 * Puts a page, with the pages under it, before, after or inside another page. Their levels and
 * the headings of their docs follow. Null when it cannot go there: into its own branch, or deeper
 * than the outline allows.
 */
export function placeBranch<T extends TMermaidTab>(
  tabs: T[],
  id: string,
  targetId: string,
  place: TPlace
): T[] | null {
  const from = tabs.findIndex((tab) => tab.id === id);
  const target = tabs.findIndex((tab) => tab.id === targetId);
  if (from < 0 || target < 0) return null;
  const end = branchEnd(tabs, from);
  if (target >= from && target < end) return null;
  const level = levelOf(tabs[target]) + (place === 'inside' ? 1 : 0);
  const branch = tabs.slice(from, end);
  const depth = Math.max(...branch.map(levelOf)) - levelOf(tabs[from]);
  if (level + depth > MAX_PAGE_LEVEL) return null;
  const step = level - levelOf(tabs[from]);
  const moved = branch.map((tab) => {
    if (!step) return tab;
    const shifted = { ...tab, level: (levelOf(tab) + step) as TMermaidTab['level'] };
    if (tab.docs) shifted.docs = shiftHeadings(tab.docs, step);
    return shifted;
  });
  const rest = [...tabs.slice(0, from), ...tabs.slice(end)];
  const at = rest.indexOf(tabs[target]);
  const to = place === 'before' ? at : branchEnd(rest, at);
  return withFittedLevels([...rest.slice(0, to), ...moved, ...rest.slice(to)]);
}

/** Puts a page, with the pages under it, at the end as a page of its own. */
export function placeAtTop<T extends TMermaidTab>(tabs: T[], id: string): T[] | null {
  const from = tabs.findIndex((tab) => tab.id === id);
  if (from < 0) return null;
  const end = branchEnd(tabs, from);
  const last = [...tabs.slice(0, from), ...tabs.slice(end)].findLast((tab) => levelOf(tab) === 0);
  if (!last) return null;
  return placeBranch(tabs, id, last.id, 'after');
}

/** Pages a page can be put inside: not its own, and with room for its depth. */
export function possibleParents<T extends TMermaidTab>(tabs: T[], id: string) {
  return tabs.filter(
    (tab, index) =>
      tab.id !== id &&
      index !==
        parentIndex(
          tabs,
          tabs.findIndex((item) => item.id === id)
        ) &&
      !!placeBranch(tabs, id, tab.id, 'inside')
  );
}
