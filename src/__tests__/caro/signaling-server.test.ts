import { createServer, Server } from 'node:http';
import { AddressInfo } from 'node:net';
import { io } from 'socket.io-client';
import { TSignalingSocket } from 'src/hooks/useCaroOnlineTransport';
import { attachSignalingServer } from 'src/server/signaling.mjs';
import { TSignalingServerToClientEvents } from 'src/types/signaling.type';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

let http: Server;
let signaling: ReturnType<typeof attachSignalingServer>;
let url: string;
const sockets: TSignalingSocket[] = [];

beforeEach(async () => {
  http = createServer();
  signaling = attachSignalingServer(http);
  await new Promise<void>((resolve) => http.listen(0, resolve));
  url = `http://localhost:${(http.address() as AddressInfo).port}/game-signal`;
});

afterEach(async () => {
  sockets.splice(0).forEach((socket) => socket.disconnect());
  await signaling.close();
});

/** A client that records the offers and answers it receives. */
async function connect() {
  const socket: TSignalingSocket = io(url, { transports: ['websocket'], forceNew: true });
  sockets.push(socket);
  const signals: string[] = [];
  socket.on('receive_signal', ({ signal }) => signals.push(signal));
  await new Promise<void>((resolve) => socket.on('connect', resolve));
  return { socket, signals };
}

function next<E extends keyof TSignalingServerToClientEvents>(socket: TSignalingSocket, event: E) {
  return new Promise<Parameters<TSignalingServerToClientEvents[E]>[0]>((resolve) =>
    socket.once(event, resolve as never)
  );
}

async function createRoom(socket: TSignalingSocket) {
  const created = next(socket, 'room_created');
  socket.emit('create_room');
  return (await created).roomCode;
}

async function join(socket: TSignalingSocket, roomCode: string) {
  const joined = next(socket, 'joined_room');
  socket.emit('join_room', { roomCode });
  await joined;
}

// Long enough for anything the server already sent to arrive.
const settle = () => new Promise((resolve) => setTimeout(resolve, 100));

describe('Caro signaling server', () => {
  it('hands a guest the offer the host sent while the room was still empty', async () => {
    const host = await connect();
    const guest = await connect();
    const roomCode = await createRoom(host.socket);
    host.socket.emit('send_signal', { roomCode, signal: 'offer' });
    await settle();
    await join(guest.socket, roomCode);
    await settle();
    expect(guest.signals).toEqual(['offer']);
  });

  it('hands the offer to the next guest when the first one leaves', async () => {
    const host = await connect();
    const first = await connect();
    const second = await connect();
    const roomCode = await createRoom(host.socket);
    await join(first.socket, roomCode);
    host.socket.emit('send_signal', { roomCode, signal: 'offer' });
    await settle();
    const left = next(host.socket, 'peer_left');
    first.socket.disconnect();
    await left;
    await join(second.socket, roomCode);
    await settle();
    expect(second.signals).toEqual(['offer']);
  });

  it('relays signals both ways once both players are in', async () => {
    const host = await connect();
    const guest = await connect();
    const roomCode = await createRoom(host.socket);
    await join(guest.socket, roomCode);
    host.socket.emit('send_signal', { roomCode, signal: 'offer' });
    guest.socket.emit('send_signal', { roomCode, signal: 'answer' });
    await settle();
    expect(guest.signals).toEqual(['offer']);
    expect(host.signals).toEqual(['answer']);
  });

  it('ignores signals from a socket that is not in the room', async () => {
    const host = await connect();
    const stranger = await connect();
    const guest = await connect();
    const roomCode = await createRoom(host.socket);
    stranger.socket.emit('send_signal', { roomCode, signal: 'intruder' });
    await settle();
    await join(guest.socket, roomCode);
    await settle();
    expect(guest.signals).toEqual([]);
    expect(host.signals).toEqual([]);
  });
});
