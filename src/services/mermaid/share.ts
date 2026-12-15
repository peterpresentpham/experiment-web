/** A diagram travels in the URL fragment, which the browser never sends to any server. */
export const SHARE_PARAM = 'code=';
const MAX_DECODED_BYTES = 200_000;

async function pipe(bytes: Uint8Array, transform: CompressionStream | DecompressionStream) {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(transform);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function encodeDiagram(code: string) {
  const bytes = await pipe(new TextEncoder().encode(code), new CompressionStream('deflate-raw'));
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('');
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Returns null for a damaged or oversized link. */
export async function decodeDiagram(encoded: string) {
  try {
    const binary = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = await pipe(bytes, new DecompressionStream('deflate-raw'));
    if (decoded.length > MAX_DECODED_BYTES) return null;
    return new TextDecoder().decode(decoded);
  } catch {
    return null;
  }
}
