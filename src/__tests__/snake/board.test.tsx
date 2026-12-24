// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DIALOG_KEY } from 'src/configs/constance';
import { LocaleProvider } from 'src/i18n/client';
import { useDialogStore } from 'src/states/dialog.state';
import { useSnakeStore } from 'src/states/snake.state';
import SnakeView from 'src/views/SnakeView';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Node ships its own half-working `localStorage` global that shadows jsdom's.
vi.hoisted(() => {
  const data = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    },
  });
});

const store = () => useSnakeStore.getState();

function renderGame() {
  return render(
    <LocaleProvider locale="en">
      <SnakeView />
    </LocaleProvider>
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  useDialogStore.setState({ dialog: {} });
  store().fn.reset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Snake UI', () => {
  it('draws the snake and starts from the overlay button', () => {
    renderGame();
    expect(screen.getByTestId('snake-body').dataset.length).toBe('3');
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(store().status).toBe('playing');
    expect(screen.queryByRole('button', { name: 'Start' })).toBeNull();
  });

  it('moves on the clock and pauses with Space', () => {
    renderGame();
    const { x } = store().game.snake[0];
    fireEvent.keyDown(document.body, { code: 'Space' });
    act(() => void vi.advanceTimersByTime(150));
    expect(store().game.snake[0].x).toBe(x + 1);
    fireEvent.keyDown(document.body, { code: 'Space' });
    act(() => void vi.advanceTimersByTime(1000));
    expect(store().status).toBe('paused');
    expect(store().game.snake[0].x).toBe(x + 1);
  });

  it('steers with arrows and WASD', () => {
    renderGame();
    fireEvent.keyDown(document.body, { code: 'ArrowUp' });
    fireEvent.keyDown(document.body, { code: 'KeyA' });
    expect(store().game.turns).toEqual(['up', 'left']);
  });

  it('steers with a swipe', () => {
    renderGame();
    const board = screen.getByRole('img').parentElement as HTMLElement;
    // jsdom has no PointerEvent, so the coordinates travel on a mouse event of the same name.
    const pointer = (type: string, clientY: number) =>
      fireEvent(board, new MouseEvent(type, { bubbles: true, clientX: 100, clientY }));
    pointer('pointerdown', 100);
    pointer('pointermove', 40);
    expect(store().game.turns).toEqual(['up']);
  });

  it('pauses when a dialog opens and when the page is left', () => {
    const view = renderGame();
    act(() => store().fn.toggle());
    act(() => useDialogStore.getState().setDialog(DIALOG_KEY.snakeInstructionDialog, true));
    expect(store().status).toBe('paused');
    act(() => useDialogStore.getState().setDialog(DIALOG_KEY.snakeInstructionDialog, false));
    act(() => store().fn.toggle());
    view.unmount();
    expect(store().status).toBe('paused');
  });

  it('announces the result when the snake dies', () => {
    renderGame();
    act(() => store().fn.toggle());
    act(() => void vi.advanceTimersByTime(5000));
    expect(store().status).toBe('over');
    expect(screen.getByRole('status').textContent).toContain('Game over with');
  });
});
