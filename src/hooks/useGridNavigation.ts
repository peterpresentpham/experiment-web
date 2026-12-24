import { KeyboardEvent, useCallback, useState } from 'react';

const STEPS: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** The cell an arrow key leads to from `index`, or null for another key or at the edge. */
export function nextCell(index: number, key: string, rows: number, columns: number) {
  const step = STEPS[key];
  if (!step) return null;
  const row = Math.floor(index / columns) + step[0];
  const column = (index % columns) + step[1];
  if (row < 0 || row >= rows || column < 0 || column >= columns) return null;
  return row * columns + column;
}

/**
 * Keyboard play on a board of cells: one Tab stop, then the arrows move between the cells and
 * Enter or Space plays. Each cell carries `data-cell` with its index and is focusable; the one at
 * `cursor` has tabIndex 0. `gridProps` go on an element around the cells.
 */
export default function useGridNavigation(rows: number, columns: number, start = 0) {
  const [current, setCurrent] = useState(start);
  // The board may have shrunk since.
  const cursor = current < rows * columns ? current : 0;

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-cell]');
      if (!cell || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (!event.repeat) cell.click();
        return;
      }
      const next = nextCell(Number(cell.dataset.cell), event.key, rows, columns);
      if (next === null) return;
      event.preventDefault();
      setCurrent(next);
      event.currentTarget.querySelector<HTMLElement>(`[data-cell="${next}"]`)?.focus();
    },
    [rows, columns]
  );

  return { cursor, gridProps: { onKeyDown } };
}
