'use client';

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Instance } from 'simple-peer';
import { toast } from 'sonner';
import useCaroOnlineTransport from 'src/hooks/useCaroOnlineTransport';
import { useMessages } from 'src/i18n/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { createCaroMessage, decodeCaroMessage } from 'src/services/caro.utils';
import { useCaroStore } from 'src/states/caro.state';
import { useCaroChat } from 'src/states/messenger.state';
import { TConnection, TRole } from 'src/types/caro.type';
import { soundtrack } from 'src/services/soundtrack';
import { TSound } from 'src/types/global';

export type TCaroConnectionContext = {
  peer: Instance | null;
  roomCode: string;
  role: TRole;
  connectionType: TConnection;
  /** Whether the online libraries are loaded, which starts with online mode. */
  isTransportReady: boolean;
  fn: {
    initConnection: (role: TRole) => void;
    joinRoom: (roomCode: string) => void;
  };
};

const caroConnectionContextDefault: TCaroConnectionContext = {
  peer: null,
  roomCode: '',
  role: 'host',
  connectionType: 'init',
  isTransportReady: false,
  fn: {
    initConnection: () => {},
    joinRoom: () => {},
  },
};

const CaroConnectionContext = createContext<TCaroConnectionContext>(caroConnectionContextDefault);

interface TProps {
  children: ReactNode;
}

export default function CaroConnectionProvider({ children }: TProps) {
  const [peer, setPeer] = useState<Instance | null>(null);
  const [role, setRole] = useState<TRole>('host');
  const [roomCode, setRoomCode] = useState('');
  const [connection, setConnection] = useState<TConnection>('init');
  const { connection: text, config: configText } = useMessages(caroMessages);
  const roomCodeRef = useRef('');
  const pendingSignalRef = useRef<string | null>(null);
  // The live peer, for socket handlers: a signal can arrive before the next render, and it must be
  // applied once, which a state updater does not guarantee.
  const peerRef = useRef<Instance | null>(null);
  const {
    fn: { addChats },
  } = useCaroChat();
  const {
    metadata: { size, gameType, isOverride, playMode },
    fn: { setMetadata, move, undo, reset },
  } = useCaroStore();
  const { transport, retry } = useCaroOnlineTransport(playMode == 'online');
  const socket = transport?.socket ?? null;

  const flushRoomCode = useCallback(
    (code: string) => {
      roomCodeRef.current = code;
      setRoomCode(code);
      if (pendingSignalRef.current && socket) {
        socket.emit('send_signal', { roomCode: code, signal: pendingSignalRef.current });
        pendingSignalRef.current = null;
      }
    },
    [socket]
  );

  const sendSignal = useCallback(
    (signal: string) => {
      if (roomCodeRef.current && socket) {
        socket.emit('send_signal', { roomCode: roomCodeRef.current, signal });
      } else {
        pendingSignalRef.current = signal;
      }
    },
    [socket]
  );

  const replacePeer = useCallback((next: Instance | null) => {
    peerRef.current = next;
    setPeer(next);
  }, []);

  /** Back to the state before connecting, so that a new connection can be made. */
  const resetConnection = useCallback(() => {
    setConnection('init');
    setRoomCode('');
    roomCodeRef.current = '';
    pendingSignalRef.current = null;
    replacePeer(null);
  }, [replacePeer]);

  const initConnection = useCallback(
    (type: TRole) => {
      if (!transport) {
        toast.error(text.notReady);
        retry();
        return;
      }
      setRole(type);
      setConnection('connecting');
      if (type == 'host') {
        replacePeer(new transport.Peer({ initiator: true, trickle: false }));
      }
    },
    [transport, retry, text, replacePeer]
  );

  const joinRoom = useCallback(
    (code: string) => {
      if (!transport) {
        toast.error(text.notReady);
        retry();
        return;
      }
      roomCodeRef.current = code;
      setRoomCode(code);
      replacePeer(new transport.Peer({ initiator: false, trickle: false }));
      transport.socket.emit('join_room', { roomCode: code });
    },
    [transport, retry, text, replacePeer]
  );

  useEffect(() => {
    if (socket && peer && role == 'host' && !roomCodeRef.current) socket.emit('create_room');
  }, [socket, peer, role]);

  useEffect(() => {
    if (!socket) return;

    const onRoomCreated = ({ roomCode: code }: { roomCode: string }) => flushRoomCode(code);
    const onPeerJoined = () => toast.info(text.friendJoined);
    const onPeerLeft = () => {
      if (connection != 'connected') toast.warning(text.friendLeft);
    };
    const onRoomError = ({ reason }: { reason: string }) => {
      toast.error(text.roomErrors[reason as keyof typeof text.roomErrors] ?? reason);
      peerRef.current?.destroy();
      resetConnection();
    };
    const onReceiveSignal = ({ signal }: { signal: string }) => peerRef.current?.signal(signal);

    socket.on('room_created', onRoomCreated);
    socket.on('peer_joined', onPeerJoined);
    socket.on('peer_left', onPeerLeft);
    socket.on('room_error', onRoomError);
    socket.on('receive_signal', onReceiveSignal);

    return () => {
      socket.off('room_created', onRoomCreated);
      socket.off('peer_joined', onPeerJoined);
      socket.off('peer_left', onPeerLeft);
      socket.off('room_error', onRoomError);
      socket.off('receive_signal', onReceiveSignal);
    };
  }, [socket, connection, flushRoomCode, resetConnection, text]);

  useEffect(() => {
    if (peer && connection == 'connected' && role == 'host') {
      peer.send(createCaroMessage('sync', size, gameType, isOverride ? 1 : 0));
    }
  }, [connection, gameType, isOverride, size, peer, role]);

  useEffect(() => {
    if (peer) {
      peer.on('signal', (data) => {
        sendSignal(JSON.stringify(data));
      });

      peer.on('connect', () => {
        addChats('yourChat', text.greeting);
        peer.send(createCaroMessage('chat', text.greeting));
        setConnection('connected');
      });

      peer.on('data', (data) => {
        try {
          const sData = data.toString();
          const result = decodeCaroMessage(sData);
          if (result) {
            const { type, message } = result;
            if (type == 'chat') {
              addChats('friendChat', message);
              toast.info(text.newMessage);
            } else if (type == 'sync') {
              const { size, gameType, isOverride } = message;
              setMetadata({ size, gameType, isOverride });
              toast.info(text.syncBoard(size));
              toast.info(text.syncGameType(configText[gameType], isOverride));
            } else if (type == 'move') {
              const location = Number(message);
              soundtrack.play({ type: TSound.PLACE_OPPONENT });
              move(location);
            } else if (type == 'undo') {
              soundtrack.play({ type: TSound.UNDO });
              undo();
              toast.warning(text.opponentUndo);
            } else if (type == 'newGame') reset();
          } else toast.error(text.decodeError);
        } catch (error) {
          console.error(error);
        }
      });

      peer.on('error', (error) => {
        console.error('Caro peer-to-peer error:', error);
        toast.error(String(error));
      });

      peer.on('close', () => {
        // A peer that was already replaced must not reset its successor.
        if (peerRef.current !== peer) return;
        toast.info(text.closed);
        resetConnection();
      });

      return () => peer.destroy();
    }
  }, [
    addChats,
    move,
    peer,
    sendSignal,
    setMetadata,
    reset,
    resetConnection,
    undo,
    text,
    configText,
  ]);

  const contextData = useMemo<TCaroConnectionContext>(() => {
    return {
      peer,
      roomCode,
      role,
      connectionType: connection,
      isTransportReady: transport !== null,
      fn: { initConnection, joinRoom },
    };
  }, [initConnection, peer, roomCode, role, connection, transport, joinRoom]);

  return (
    <CaroConnectionContext.Provider value={contextData}>{children}</CaroConnectionContext.Provider>
  );
}

export function useCaroConnectionContext() {
  return useContext(CaroConnectionContext);
}
