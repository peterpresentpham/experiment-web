// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import useGridNavigation, { nextCell } from 'src/hooks/useGridNavigation';
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(cleanup);

describe('nextCell', () => {
  it('moves within the board and stops at its edges', () => {
    expect(nextCell(4, 'ArrowUp', 3, 3)).toBe(1);
    expect(nextCell(4, 'ArrowRight', 3, 3)).toBe(5);
    expect(nextCell(5, 'ArrowRight', 3, 3)).toBeNull();
    expect(nextCell(7, 'ArrowDown', 3, 3)).toBeNull();
    expect(nextCell(4, 'a', 3, 3)).toBeNull();
  });
});

function Grid({ onPlay }: { onPlay: (cell: number) => void }) {
  const { cursor, gridProps } = useGridNavigation(2, 2);
  return (
    <div {...gridProps}>
      {[0, 1, 2, 3].map((cell) => (
        <div
          key={cell}
          role="button"
          data-cell={cell}
          tabIndex={cursor === cell ? 0 : -1}
          onClick={() => onPlay(cell)}
        />
      ))}
    </div>
  );
}

describe('useGridNavigation', () => {
  it('moves the focus with the arrows and plays with Enter', () => {
    const onPlay = vi.fn();
    render(<Grid onPlay={onPlay} />);
    const cells = screen.getAllByRole('button');
    cells[0].focus();
    fireEvent.keyDown(cells[0], { key: 'ArrowDown' });
    expect(document.activeElement).toBe(cells[2]);
    expect(cells.map((cell) => cell.tabIndex)).toEqual([-1, -1, 0, -1]);
    fireEvent.keyDown(cells[2], { key: 'Enter' });
    expect(onPlay).toHaveBeenCalledExactlyOnceWith(2);
  });
});
