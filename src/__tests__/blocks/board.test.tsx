// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { DIALOG_KEY } from 'src/configs/constance';
import { LocaleProvider } from 'src/i18n/client';
import { useBlocksStore } from 'src/states/blocks.state';
import { useDialogStore } from 'src/states/dialog.state';
import BlocksView from 'src/views/BlocksView';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Node ships its own half-working `localStorage` global that shadows jsdom's; the persisted store
// needs a working one before it is created.
const storage = vi.hoisted(() => {
  const data = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    },
  });
  return data;
});

const store = () => useBlocksStore.getState();
const press = (code: string, options: KeyboardEventInit = {}) =>
  act(() => void fireEvent.keyDown(document.body, { code, ...options }));

function renderGame() {
  return render(
    <LocaleProvider locale="en">
      <BlocksView />
    </LocaleProvider>
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  useDialogStore.setState({ dialog: {} });
  useBlocksStore.setState({ bestScore: 0 });
  store().fn.reset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Falling blocks UI', () => {
  it('starts with Space and lets the piece fall', () => {
    renderGame();
    expect(screen.getAllByTestId('blocks-piece')).toHaveLength(4);
    const { y } = store().game.piece;
    press('Space');
    expect(store().status).toBe('playing');
    act(() => void vi.advanceTimersByTime(1000));
    expect(store().game.piece.y).toBe(y + 1);
  });

  it('moves, holds and drops from the keyboard', () => {
    renderGame();
    press('Space');
    const { x, kind } = store().game.piece;
    press('ArrowLeft');
    expect(store().game.piece.x).toBe(x - 1);
    press('KeyC');
    expect(store().game.hold).toBe(kind);
    press('Space');
    expect(screen.getAllByTestId('blocks-locked')).toHaveLength(4);
  });

  it('drops once however long Space is held', () => {
    renderGame();
    press('Space');
    press('Space', { repeat: true });
    expect(store().game.locked).toBe(0);
  });

  it('ignores moves while paused', () => {
    renderGame();
    press('Space');
    press('KeyP');
    const { game } = store();
    press('ArrowLeft');
    act(() => void vi.advanceTimersByTime(2000));
    expect(store().game).toBe(game);
  });

  it('pauses when a dialog opens and when the page is left', () => {
    const view = renderGame();
    press('Space');
    act(() => useDialogStore.getState().setDialog(DIALOG_KEY.blocksInstructionDialog, true));
    expect(store().status).toBe('paused');
    act(() => useDialogStore.getState().setDialog(DIALOG_KEY.blocksInstructionDialog, false));
    press('Space');
    view.unmount();
    expect(store().status).toBe('paused');
  });

  it('keeps the result on screen and saves only the record', () => {
    renderGame();
    press('Space');
    for (let i = 0; i < 40; i++) press('Space');
    expect(store().status).toBe('over');
    expect(screen.getByRole('status').textContent).toContain('New best score!');
    const saved = JSON.parse(storage.get('experiment.blocks') ?? '{}');
    expect(saved.state).toEqual({ bestScore: store().game.score });
  });

  it('repeats a held on-screen button', () => {
    renderGame();
    press('Space');
    const { x } = store().game.piece;
    const left = screen.getByRole('button', { name: 'Move left' });
    act(() => void fireEvent.pointerDown(left));
    act(() => void vi.advanceTimersByTime(240));
    act(() => void fireEvent.pointerUp(left));
    expect(store().game.piece.x).toBeLessThan(x - 1);
  });
});
