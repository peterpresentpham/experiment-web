import { useCallback, useEffect, useRef, useState } from 'react';
import type Peer from 'simple-peer';
import type { Socket } from 'socket.io-client';
import { GAME_SIGNAL_URL } from 'src/configs/constance';
import {
  TSignalingClientToServerEvents,
  TSignalingServerToClientEvents,
} from 'src/types/signaling.type';

export type TSignalingSocket = Socket<
  TSignalingServerToClientEvents,
  TSignalingClientToServerEvents
>;

type TTransport = { socket: TSignalingSocket; Peer: typeof Peer };

/**
 * Loads the online-play libraries and connects to the signaling server the first time `enabled`
 * is true. The connection is then kept until unmount, so switching modes does not open a new room.
 * `transport` is null until both are ready; `retry` loads again after a failure.
 */
export default function useCaroOnlineTransport(enabled: boolean) {
  const [transport, setTransport] = useState<TTransport | null>(null);
  const [wanted, setWanted] = useState(enabled);
  const [attempt, setAttempt] = useState(0);
  const failedRef = useRef(false);
  // Latched during render, as React recommends over an effect.
  if (enabled && !wanted) setWanted(true);

  useEffect(() => {
    if (!wanted) return;
    let socket: TSignalingSocket | undefined;
    let cancelled = false;
    failedRef.current = false;

    Promise.all([import('socket.io-client'), import('simple-peer')])
      .then(([{ io }, peerModule]) => {
        if (cancelled) return;
        socket = io(`${GAME_SIGNAL_URL}/game-signal`, { autoConnect: false });
        socket.connect();
        setTransport({ socket, Peer: peerModule.default });
      })
      .catch((error) => {
        failedRef.current = true;
        console.error('Caro online libraries failed to load:', error);
      });

    return () => {
      cancelled = true;
      socket?.disconnect();
    };
  }, [wanted, attempt]);

  const retry = useCallback(() => {
    if (failedRef.current) setAttempt((count) => count + 1);
  }, []);

  return { transport, retry };
}
