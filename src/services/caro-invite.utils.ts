const PARAM = 'room';
// The alphabet of the codes the signaling server hands out (src/server/signaling.mjs).
const CODE = /^[A-HJ-NP-Z2-9]{6}$/;

/** The room an invite link leads to, or null when the address has none. */
export function roomInSearch(search: string) {
  const code = new URLSearchParams(search).get(PARAM)?.toUpperCase() ?? '';
  return CODE.test(code) ? code : null;
}

/** A link that opens this page and offers to join the room. */
export function caroInviteUrl(roomCode: string) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.searchParams.set(PARAM, roomCode);
  return url.toString();
}
