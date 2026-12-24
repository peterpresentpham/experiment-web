// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import CaroInviteDialog from 'src/components/AppDialog/CaroInviteDialog';
import { LocaleProvider } from 'src/i18n/client';
import { useCaroStore } from 'src/states/caro.state';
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

const connection = vi.hoisted(() => ({
  isTransportReady: false,
  fn: { initConnection: vi.fn(), joinRoom: vi.fn() },
}));
vi.mock('src/context/caro-connection.context', () => ({
  useCaroConnectionContext: () => connection,
}));

const view = () => (
  <LocaleProvider locale="en">
    <CaroInviteDialog />
  </LocaleProvider>
);

beforeEach(() => {
  vi.clearAllMocks();
  connection.isTransportReady = false;
  useCaroStore.getState().fn.setMetadata({ playMode: 'offline' });
  window.history.replaceState(null, '', '/en/caro?room=ABC234');
});
afterEach(cleanup);

describe('CaroInviteDialog', () => {
  it('joins the room of the link once online play has loaded', async () => {
    const { rerender } = render(view());
    fireEvent.click(screen.getByRole('button', { name: 'Join' }));
    expect(useCaroStore.getState().metadata.playMode).toBe('online');
    expect(connection.fn.joinRoom).not.toHaveBeenCalled();

    connection.isTransportReady = true;
    rerender(view());
    await waitFor(() => expect(connection.fn.joinRoom).toHaveBeenCalledExactlyOnceWith('ABC234'));
    expect(connection.fn.initConnection).toHaveBeenCalledExactlyOnceWith('guest');
    expect(window.location.search).toBe('');
  });

  it('leaves the game alone when declined', async () => {
    render(view());
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(useCaroStore.getState().metadata.playMode).toBe('offline');
    expect(window.location.search).toBe('');
  });
});
