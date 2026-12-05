// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import useCaroOnlineTransport from 'src/hooks/useCaroOnlineTransport';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const socket = { connect: vi.fn(), disconnect: vi.fn() };
const io = vi.fn(() => socket);
vi.mock('socket.io-client', () => ({ io }));
vi.mock('simple-peer', () => ({ default: class {} }));

describe('useCaroOnlineTransport', () => {
  beforeEach(() => vi.clearAllMocks());

  it('opens nothing while online play is off', () => {
    const { result } = renderHook(() => useCaroOnlineTransport(false));
    expect(result.current.transport).toBeNull();
    expect(io).not.toHaveBeenCalled();
  });

  it('connects once, keeps the connection after leaving online mode and closes on unmount', async () => {
    const { result, rerender, unmount } = renderHook(
      ({ enabled }) => useCaroOnlineTransport(enabled),
      { initialProps: { enabled: false } }
    );
    rerender({ enabled: true });
    await waitFor(() => expect(result.current.transport).not.toBeNull());
    rerender({ enabled: false });
    rerender({ enabled: true });
    expect(io).toHaveBeenCalledTimes(1);
    expect(socket.disconnect).not.toHaveBeenCalled();
    unmount();
    expect(socket.disconnect).toHaveBeenCalledTimes(1);
  });
});
