import { HOME_GRIP, MOVE_TRICKS, TRIGGERS } from 'src/configs/rubikHands.config';
import { applyAlg, moveVelocity, Vec } from 'src/lib/cube/cube';
import { fingerMarkGeometry, TFingerMark } from 'src/lib/cube/render';
import { describe, expect, it } from 'vitest';

/** Where the sticker under a mark ends up after the move, as a sticker centre. */
function stickerCentreAfter(mark: TFingerMark, move: string): Vec {
  const [moved] = applyAlg(
    [{ pos: mark.pos, normal: mark.normal, color: 'U', home: mark.pos }],
    move
  );
  return moved.pos.map((c, i) => c + moved.normal[i] * 0.5) as Vec;
}

describe('finger trick diagrams', () => {
  it('computes the direction a point moves in', () => {
    // R lifts the front of the right face; U sends the front-right corner to the left.
    expect(moveVelocity('R', [1.5, 0, 1])[1]).toBeGreaterThan(0);
    expect(moveVelocity('U', [1, 1.5, 1])[0]).toBeLessThan(0);
    expect(moveVelocity("U'", [1, 1.5, 1])[0]).toBeGreaterThan(0);
  });

  it('draws every arrow the way the sticker really moves', () => {
    for (const trick of MOVE_TRICKS) {
      for (const mark of trick.marks) {
        const { center, tip } = fingerMarkGeometry(mark);
        expect(tip, trick.move).toBeDefined();
        const after = stickerCentreAfter(mark, mark.move!);
        const arrow = tip!.map((c, i) => c - center[i]);
        const travel = after.map((c, i) => c - center[i]);
        const agreement = arrow.reduce((sum, c, i) => sum + c * travel[i], 0);
        expect(agreement, `${trick.move} at ${mark.pos}`).toBeGreaterThan(0);
      }
    }
  });

  it('puts every mark on a face the camera can see', () => {
    const all = [
      ...MOVE_TRICKS.map((trick) => ({ view: trick.view, marks: trick.marks })),
      ...HOME_GRIP,
    ];
    for (const { view, marks } of all) {
      for (const mark of marks) {
        expect(fingerMarkGeometry(mark, view).visible, `${mark.pos} / ${view}`).toBe(true);
      }
    }
  });

  it('has a card for every move used in a trigger', () => {
    const moves = new Set(MOVE_TRICKS.map((trick) => trick.move));
    for (const trigger of TRIGGERS) {
      for (const move of trigger.moves) expect(moves.has(move), move).toBe(true);
    }
  });
});
