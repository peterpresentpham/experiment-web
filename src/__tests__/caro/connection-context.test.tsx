// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { ReactNode, StrictMode } from 'react';
import CaroConnectionProvider, {
  useCaroConnectionContext,
} from 'src/context/caro-connection.context';
import { LocaleProvider } from 'src/i18n/client';
import { useCaroStore } from 'src/states/caro.state';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const fake = vi.hoisted(() => {
  // Node ships its own half-working `localStorage` global that shadows jsdom's.
  const data = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    },
  });

  type THandler = (payload?: unknown) => void;
  class Emitter {
    handlers = new Map<string, Set<THandler>>();
    on(event: string, handler: THandler) {
      this.handlers.set(event, (this.handlers.get(event) ?? new Set()).add(handler));
    }
    off(event: string, handler: THandler) {
      this.handlers.get(event)?.delete(handler);
    }
    fire(event: string, payload?: unknown) {
      this.handlers.get(event)?.forEach((handler) => handler(payload));
    }
  }
  const peers: Peer[] = [];
  class Peer extends Emitter {
    signal = vi.fn();
    send = vi.fn();
    destroy = vi.fn();
    constructor() {
      super();
      peers.push(this);
    }
  }
  const socket = Object.assign(new Emitter(), { emit: vi.fn() });
  return { peers, socket, transport: { socket, Peer } };
});

vi.mock('src/hooks/useCaroOnlineTransport', () => ({
  default: () => ({ transport: fake.transport, retry: () => {} }),
}));

// Strict mode runs state updaters twice, as the dev server does.
const wrapper = ({ children }: { children: ReactNode }) => (
  <StrictMode>
    <LocaleProvider locale="en">
      <CaroConnectionProvider>{children}</CaroConnectionProvider>
    </LocaleProvider>
  </StrictMode>
);

const render = () => renderHook(() => useCaroConnectionContext(), { wrapper });

beforeEach(() => {
  fake.peers.length = 0;
  fake.socket.handlers.clear();
  useCaroStore.getState().fn.setMetadata({ playMode: 'online' });
});
afterEach(cleanup);

describe('Caro online connection', () => {
  it('applies the offer of the host exactly once', () => {
    const { result } = render();
    act(() => result.current.fn.initConnection('guest'));
    act(() => result.current.fn.joinRoom('ABC234'));
    act(() => fake.socket.fire('receive_signal', { signal: 'offer' }));
    expect(fake.peers).toHaveLength(1);
    expect(fake.peers[0].signal.mock.calls).toEqual([['offer']]);
  });

  it('accepts an offer that arrives before the next render', () => {
    const { result } = render();
    act(() => result.current.fn.initConnection('guest'));
    act(() => {
      result.current.fn.joinRoom('ABC234');
      fake.socket.fire('receive_signal', { signal: 'offer' });
    });
    expect(fake.peers[0].signal.mock.calls).toEqual([['offer']]);
  });

  it('lets the host open a new room after the connection closes', () => {
    const { result } = render();
    act(() => result.current.fn.initConnection('host'));
    act(() => fake.socket.fire('room_created', { roomCode: 'ABC234' }));
    act(() => fake.peers[0].fire('connect'));
    act(() => fake.peers[0].fire('close'));
    expect(result.current.peer).toBeNull();
    expect(result.current.connectionType).toBe('init');

    fake.socket.emit.mockClear();
    act(() => result.current.fn.initConnection('host'));
    expect(fake.socket.emit).toHaveBeenCalledWith('create_room');
    act(() => fake.socket.fire('receive_signal', { signal: 'answer' }));
    expect(fake.peers.at(-1)?.signal.mock.calls).toEqual([['answer']]);
    expect(fake.peers[0].signal).not.toHaveBeenCalled();
  });
});
