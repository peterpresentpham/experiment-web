import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createActor } from 'xstate';
import { pikachuRoundTransformations } from 'src/configs/pikachu.constance';
import { PATH_DISPLAY_MS, pikachuMachine } from 'src/state-machine/pikachu.state-machine';
import { usePikachuStore } from 'src/states/pikachu.state';
import { TPosition } from 'src/types/global';
import {
  PikachuMachineEvent,
  PikachuMachineState,
  TPikachuTransform,
} from 'src/types/pikachu.type';
import { withBorder } from '../services/pikachu-helpers';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), warning: vi.fn() } }));
vi.mock('src/services/soundtrack', () => ({ soundtrack: { play: vi.fn() } }));

const ROWS = 4;
const COLUMNS = 6;

function loadBoard(
  raw: Array<Array<number>>,
  metadata: Partial<{
    gameType: 'normal' | 'randomBoard';
    round: number;
    roundList: Array<TPikachuTransform>;
    randomRoundListIndex: number;
  }> = {},
  rawUnder?: Array<Array<number>>
) {
  usePikachuStore.setState({
    board: withBorder(raw),
    underBoard: rawUnder ? withBorder(rawUnder) : [],
    suggestion: [],
    metadata: {
      ...usePikachuStore.getState().metadata,
      numberOfRows: ROWS,
      numberOfColumns: COLUMNS,
      numberOfLines: 2,
      imgType: 'magic',
      gameType: 'normal',
      round: 1,
      roundList: pikachuRoundTransformations,
      randomRoundListIndex: 0,
      ...metadata,
    },
  });
  const actor = createActor(pikachuMachine).start();
  actor.send({ type: PikachuMachineEvent.LOAD_SAVE_GAME });
  return actor;
}

function match(actor: ReturnType<typeof loadBoard>, first: TPosition, second: TPosition) {
  actor.send({ type: PikachuMachineEvent.MOVE, position: first });
  actor.send({ type: PikachuMachineEvent.MOVE, position: second });
  vi.advanceTimersByTime(PATH_DISPLAY_MS);
}

// One matching pair in the top-left corner, everything else empty.
const LAST_PAIR = [
  [1, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
];

describe('pikachu game flow', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('starts the next round with a full board after clearing one', () => {
    const actor = loadBoard(LAST_PAIR, { round: 2 });
    match(actor, [1, 1], [1, 2]);

    expect(actor.getSnapshot().value).toBe(PikachuMachineState.PLAYING);
    const { board, metadata, suggestion } = usePikachuStore.getState();
    expect(metadata.round).toBe(3);
    expect(board.slice(1, -1).every((row) => row.slice(1, -1).every((value) => value > 0))).toBe(
      true
    );
    expect(suggestion.length).toBeGreaterThan(1);
  });

  it('wraps back to round one after the last round', () => {
    const actor = loadBoard(LAST_PAIR, { round: pikachuRoundTransformations.length });
    match(actor, [1, 1], [1, 2]);
    expect(usePikachuStore.getState().metadata.round).toBe(1);
  });

  it('wraps back when the stored round is past a shortened round list', () => {
    const actor = loadBoard(LAST_PAIR, { round: 9, roundList: ['normal', 'fallDown'] });
    match(actor, [1, 1], [1, 2]);
    expect(usePikachuStore.getState().metadata.round).toBe(1);
  });

  it('ends the game when random mode is cleared', () => {
    const actor = loadBoard(LAST_PAIR, { gameType: 'randomBoard', randomRoundListIndex: 3 });
    match(actor, [1, 1], [1, 2]);
    expect(actor.getSnapshot().value).toBe(PikachuMachineState.INITIAL);
  });

  it('plays with an empty round list instead of crashing', () => {
    const actor = loadBoard(
      [
        [1, 1, 2, 2, 0, 0],
        [0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0, 0],
      ],
      { roundList: [] }
    );
    match(actor, [1, 1], [1, 2]);
    expect(actor.getSnapshot().value).toBe(PikachuMachineState.PLAYING);
    expect(usePikachuStore.getState().board[1].slice(1, 5)).toEqual([0, 0, 2, 2]);
  });

  it('reshuffles automatically when no move is left', () => {
    // After the 1s go, the 2s and 3s block each other on the diagonals.
    const actor = loadBoard([
      [1, 1, 0, 0, 0, 0],
      [0, 0, 2, 3, 0, 0],
      [0, 0, 3, 2, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ]);
    match(actor, [1, 1], [1, 2]);
    expect(actor.getSnapshot().value).toBe(PikachuMachineState.PLAYING);
    const { board, suggestion } = usePikachuStore.getState();
    const [first, last] = [suggestion[0], suggestion[suggestion.length - 1]];
    expect(board[first[0]][first[1]]).toBe(board[last[0]][last[1]]);
  });

  it('applies the round transform after a match', () => {
    // Round 2 is fallDown: the 3 above the removed pair drops into the gap.
    const actor = loadBoard(
      [
        [0, 3, 0, 0, 0, 0],
        [0, 1, 0, 0, 0, 0],
        [0, 1, 0, 0, 0, 0],
        [0, 2, 2, 0, 0, 0],
      ],
      { round: 2 }
    );
    match(actor, [2, 2], [3, 2]);
    const { board } = usePikachuStore.getState();
    expect(board.slice(1, 5).map((row) => row[2])).toEqual([0, 0, 3, 2]);
  });

  describe('stacked', () => {
    const EMPTY = [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ];

    it('shows the hidden pair instead of clearing the round, then moves on once it is gone', () => {
      const under = EMPTY.map((row) => row.slice());
      under[0][0] = 5;
      under[0][1] = 5;
      const actor = loadBoard(LAST_PAIR, { round: 2 }, under);

      match(actor, [1, 1], [1, 2]);
      let state = usePikachuStore.getState();
      expect(state.board[1].slice(1, 3)).toEqual([5, 5]);
      expect(state.underBoard[1].slice(1, 3)).toEqual([0, 0]);
      expect(state.metadata.round).toBe(2);

      match(actor, [1, 1], [1, 2]);
      state = usePikachuStore.getState();
      expect(state.metadata.round).toBe(3);
      expect(actor.getSnapshot().value).toBe(PikachuMachineState.PLAYING);
    });

    it('shifts only the cell left empty, carrying the hidden piece of a moving stack', () => {
      // Round 2 is fallDown. [2,2] hides a 4, which shows in place; [3,2] hides nothing and is left
      // empty, so the pieces above drop by one and the 3 keeps the 6 hidden under it.
      const under = EMPTY.map((row) => row.slice());
      under[0][1] = 6;
      under[1][1] = 4;
      const actor = loadBoard(
        [
          [0, 3, 0, 0, 0, 0],
          [0, 1, 0, 0, 0, 0],
          [0, 1, 0, 0, 0, 0],
          [0, 2, 2, 0, 0, 0],
        ],
        { round: 2 },
        under
      );
      match(actor, [2, 2], [3, 2]);
      const { board, underBoard } = usePikachuStore.getState();
      expect(board.slice(1, 5).map((row) => row[2])).toEqual([0, 3, 4, 2]);
      expect(underBoard.slice(1, 5).map((row) => row[2])).toEqual([0, 6, 0, 0]);
    });

    it('rescues a last stack that holds both pieces of a pair', () => {
      // After the 1s go only [2,4] is left, with its partner hidden under it.
      const under = EMPTY.map((row) => row.slice());
      under[1][3] = 7;
      const actor = loadBoard(
        [
          [1, 1, 0, 0, 0, 0],
          [0, 0, 0, 7, 0, 0],
          [0, 0, 0, 0, 0, 0],
          [0, 0, 0, 0, 0, 0],
        ],
        {},
        under
      );
      match(actor, [1, 1], [1, 2]);
      expect(actor.getSnapshot().value).toBe(PikachuMachineState.PLAYING);
      const { board, underBoard, suggestion } = usePikachuStore.getState();
      expect(board.flat().filter((value) => value > 0)).toHaveLength(2);
      expect(underBoard.flat().every((value) => value == 0)).toBe(true);
      expect(suggestion.length).toBeGreaterThan(1);
    });

    it('creates a hidden layer for new games only when stacking is on', () => {
      const actor = loadBoard(LAST_PAIR);
      usePikachuStore.getState().fn.setMetadata({ stacked: true });
      actor.send({ type: PikachuMachineEvent.CREATE, mode: 'newGame' });
      const hidden = usePikachuStore
        .getState()
        .underBoard.flat()
        .filter((value) => value > 0);
      expect(hidden).toHaveLength((ROWS * COLUMNS) / 2);

      usePikachuStore.getState().fn.setMetadata({ stacked: false });
      actor.send({ type: PikachuMachineEvent.CREATE, mode: 'newGame' });
      expect(usePikachuStore.getState().underBoard).toEqual([]);
    });
  });
});
