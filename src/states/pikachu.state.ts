import {
  PIKACHU_NUM_TYPES,
  pikachuImageSets,
  pikachuRoundTransformations,
} from 'src/configs/pikachu.constance';
import { getRandom } from 'src/services';
import { matchPoints, nextCombo } from 'src/services/pikachu/score.utils';
import { TPosition } from 'src/types/global';
import { TPikachuGame, TPikachuImg, TPikachuTransform } from 'src/types/pikachu.type';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

type TPikachuMetadataType = {
  numberOfRows: number;
  numberOfColumns: number;
  numberOfLines: number;
  round: number;
  imgType: TPikachuImg;
  roundList: Array<TPikachuTransform>;
  randomRoundListIndex: number;
  gameType: TPikachuGame;
  // Whether new boards hide a second layer of pieces (see src/services/pikachu/stack.utils.ts).
  stacked: boolean;
};

type TPikachuPlay = {
  score: number;
  /** Seconds played, kept across the rounds of a game. */
  elapsed: number;
  combo: number;
  lastMatchAt: number | null;
  /** The latest match, for the points shown on the board. */
  lastMatch: { id: number; points: number; position: TPosition } | null;
};

const NEW_PLAY: TPikachuPlay = {
  score: 0,
  elapsed: 0,
  combo: 0,
  lastMatchAt: null,
  lastMatch: null,
};

type TPikachuStateType = {
  play: TPikachuPlay;
  bestScore: number;
  metadata: TPikachuMetadataType;
  board: Array<Array<number>>;
  // Hidden pieces under `board`; an empty array when the current game is not stacked.
  underBoard: Array<Array<number>>;
  suggestion: Array<TPosition>;
  fn: {
    createBoard: (
      mode: 'newGame' | 'nextRound',
      board: number[][],
      path: TPosition[],
      underBoard: number[][]
    ) => void;
    changeBoard: (board: number[][], path: TPosition[], underBoard: number[][]) => void;
    move: (board: Array<Array<number>>, underBoard: Array<Array<number>>) => void;
    movePath: (
      board: Array<Array<number>>,
      path: Array<TPosition>,
      underBoard: Array<Array<number>>
    ) => void;
    /** Scores a match whose last piece was at `position`. */
    recordMatch: (position: TPosition) => void;
    tick: () => void;
    setMetadata: (metadata: Partial<TPikachuMetadataType>) => void;
  };
};

type TPikachuSavedState = Pick<
  TPikachuStateType,
  'metadata' | 'board' | 'underBoard' | 'suggestion'
>;

/**
 * Version 2 replaced the 'internal' and 'external' (1025 Pokémon) image sets: a saved game moves to
 * the default set, and a board using pieces past the sets' range is dropped.
 * Version 3 dropped the 'blind' game type and merged 'customBoard' into 'normal' (both played the
 * round list in order), and added stacking, off for older saves.
 * Version 4 replaced the 'creatures' image set with 'mythical'.
 */
export function migratePikachuState(persistedState: unknown, version: number) {
  const state = { ...(persistedState as TPikachuSavedState) };
  if (version < 2 && state.metadata) {
    if (!pikachuImageSets.includes(state.metadata.imgType))
      state.metadata = { ...state.metadata, imgType: 'magic' };
    if (state.board?.some((row) => row.some((value) => value > PIKACHU_NUM_TYPES))) {
      state.board = [];
      state.suggestion = [];
    }
  }
  if (version < 3 && state.metadata) {
    const gameType: TPikachuGame =
      (state.metadata.gameType as string) == 'randomBoard' ? 'randomBoard' : 'normal';
    state.metadata = { ...state.metadata, gameType, stacked: false };
    state.underBoard = [];
  }
  if (version < 4 && (state.metadata?.imgType as string) == 'creatures') {
    state.metadata = { ...state.metadata, imgType: 'mythical' };
  }
  return state as TPikachuStateType;
}

export const usePikachuStore = create<
  TPikachuStateType,
  [['zustand/persist', unknown], ['zustand/immer', unknown]]
>(
  persist(
    immer((set) => {
      return {
        metadata: {
          numberOfRows: 9,
          numberOfColumns: 16,
          numberOfLines: 2,
          round: 1,
          imgType: 'magic',
          roundList: pikachuRoundTransformations,
          randomRoundListIndex: -1,
          gameType: 'normal',
          stacked: false,
        },
        board: [],
        underBoard: [],
        suggestion: [],
        play: NEW_PLAY,
        bestScore: 0,
        fn: {
          createBoard: (
            mode: 'newGame' | 'nextRound',
            board: number[][],
            path: TPosition[],
            underBoard: number[][]
          ) => {
            set((state) => {
              const { roundList, round } = state.metadata;
              state.board = board;
              state.underBoard = underBoard;
              state.suggestion = path;
              if (mode == 'newGame') state.play = NEW_PLAY;
              if (mode == 'newGame' || round >= roundList.length) state.metadata.round = 1;
              else {
                const round = state.metadata.round;
                state.metadata.round = round + 1;
              }
            });
          },
          changeBoard: (board: number[][], path: TPosition[], underBoard: number[][]) => {
            set((state) => {
              state.board = board;
              state.underBoard = underBoard;
              state.suggestion = path;
            });
          },
          move: (board: Array<Array<number>>, underBoard: Array<Array<number>>) => {
            set((state) => {
              state.board = board;
              state.underBoard = underBoard;
            });
          },
          movePath: (
            board: Array<Array<number>>,
            path: Array<TPosition>,
            underBoard: Array<Array<number>>
          ) => {
            set((state) => {
              state.board = board;
              state.underBoard = underBoard;
              state.suggestion = path;
            });
          },
          recordMatch: (position) => {
            set((state) => {
              const { combo, lastMatchAt, elapsed, lastMatch } = state.play;
              const next = nextCombo(combo, lastMatchAt, elapsed);
              const points = matchPoints(next);
              state.play.combo = next;
              state.play.lastMatchAt = elapsed;
              state.play.score += points;
              state.play.lastMatch = { id: (lastMatch?.id ?? 0) + 1, points, position };
              state.bestScore = Math.max(state.bestScore, state.play.score);
            });
          },
          tick: () => {
            set((state) => {
              state.play.elapsed += 1;
            });
          },
          setMetadata: (metadata: Partial<TPikachuMetadataType>) => {
            set((state) => {
              state.metadata = { ...state.metadata, ...metadata };
              if (metadata.gameType == 'randomBoard')
                state.metadata.randomRoundListIndex = getRandom(state.metadata.roundList.length);
            });
          },
        },
      };
    }),
    {
      name: 'experiment.pikachu',
      version: 4,
      migrate: migratePikachuState,
      partialize: (state) => {
        const { fn, ...rest } = state;
        return rest;
      },
    }
  )
);
