import { HOME_GRIP, MOVE_TRICKS, TRIGGERS } from 'src/configs/rubikHands.config';
import { applyAlg, isMovedBy, movePath, Vec } from 'src/lib/cube/cube';
import { describe, expect, it } from 'vitest';

const trick = (move: string) => MOVE_TRICKS.find((t) => t.move === move)!;
const pushers = (move: string) => trick(move).panel.fingers.filter((f) => f.push);

describe('finger trick diagrams', () => {
  it('draws turn arrows that end where the move takes the spot', () => {
    for (const move of ['R', "R'", 'U', "U'", 'F', "F'", 'D', "D'", 'L', "L'"]) {
      const point: Vec = [1, 1, 1];
      const [sticker] = applyAlg(
        [{ pos: point, normal: [0, 1, 0], color: 'U', home: point }],
        move
      );
      if (!isMovedBy(move, point)) continue;
      movePath(move, point, 90)
        .at(-1)!
        .forEach((c, i) => expect(c, move).toBeCloseTo(sticker.pos[i]));
    }
  });

  it('only pushes pieces of the layer being turned', () => {
    for (const { move, panel } of MOVE_TRICKS) {
      for (const finger of panel.fingers.filter((f) => f.push)) {
        const piece = finger.at.map((c) => Math.max(-1, Math.min(1, Math.round(c)))) as Vec;
        expect(isMovedBy(move.replace('2', ''), piece), `${move} ${finger.finger}`).toBe(true);
      }
    }
  });

  it('uses the left ring finger for D and the right one for D’', () => {
    expect(pushers('D')).toMatchObject([{ hand: 'left', finger: 'ring' }]);
    expect(pushers("D'")).toMatchObject([{ hand: 'right', finger: 'ring' }]);
  });

  it('keeps both thumbs in front and the other fingers behind in the home grip', () => {
    for (const { fingers } of Object.values(HOME_GRIP)) {
      for (const { finger, at } of fingers) {
        expect(at[2]).toBe(finger === 'thumb' ? 1.5 : -1.5);
      }
    }
  });

  it('has a card for every move used in a trigger', () => {
    const moves = new Set(MOVE_TRICKS.map((t) => t.move));
    for (const { moves: used } of TRIGGERS) {
      for (const move of used) expect(moves.has(move), move).toBe(true);
    }
  });
});
