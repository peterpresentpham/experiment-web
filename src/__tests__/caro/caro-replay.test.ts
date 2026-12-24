import { caroInviteUrl, roomInSearch } from 'src/services/caro-invite.utils';
import { isStarPoint, replaySteps } from 'src/services/caro-replay.utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('replaySteps', () => {
  it('gives each move to its player, counting back from the last one', () => {
    expect(replaySteps([5, 6, 7], 0, 3)).toEqual({ 5: 0, 6: 1, 7: 0 });
    expect(replaySteps([5, 6, 7], 1, 2)).toEqual({ 5: 1, 6: 0 });
    expect(replaySteps([5, 6], 0, 0)).toEqual({});
  });

  it('shows a move played over an earlier one only once it is reached', () => {
    // The third move takes the cell of the second.
    expect(replaySteps([5, 6, 6], 0, 2)).toEqual({ 5: 0, 6: 1 });
    expect(replaySteps([5, 6, 6], 0, 3)).toEqual({ 5: 0, 6: 0 });
  });
});

describe('isStarPoint', () => {
  const starPoints = (size: number) =>
    Array.from({ length: size * size }, (_, cell) => cell).filter((cell) =>
      isStarPoint(cell, size)
    );

  it('marks nine points on 15x15, the corners on 20x20 and none on small boards', () => {
    expect(starPoints(15)).toHaveLength(9);
    expect(starPoints(20)).toEqual([63, 76, 323, 336]);
    expect(starPoints(10)).toEqual([]);
  });
});

describe('invite links', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('reads only what looks like a room code', () => {
    expect(roomInSearch('?room=abc234')).toBe('ABC234');
    expect(roomInSearch('?room=ABC10O')).toBeNull();
    expect(roomInSearch('?room=%3Cscript%3E')).toBeNull();
    expect(roomInSearch('')).toBeNull();
  });

  it('leads back to the page with the code', () => {
    vi.stubGlobal('window', { location: { origin: 'https://example.com', pathname: '/vi/caro' } });
    const url = caroInviteUrl('ABC234');
    expect(url).toBe('https://example.com/vi/caro?room=ABC234');
    expect(roomInSearch(new URL(url).search)).toBe('ABC234');
  });
});
