import {
  advanceBlocks,
  createBlocksGame,
  hardDrop,
  holdPiece,
  movePiece,
  rotatePiece,
  softDrop,
} from 'src/services/blocks/game.utils';
import { TBlocksGameState } from 'src/types/blocks.type';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export type TBlocksStatus = 'ready' | 'playing' | 'paused' | 'over';

type TBlocksStateType = {
  bestScore: number;
  status: TBlocksStatus;
  game: TBlocksGameState;
  /** Whether the current game has beaten the best score it started with. */
  isNewBest: boolean;
  fn: {
    /** Starts, pauses or resumes; after a finished game it sets up the next one. */
    toggle: () => void;
    pause: () => void;
    reset: () => void;
    tick: (elapsed: number) => void;
    move: (dx: -1 | 1) => void;
    rotate: (turn: -1 | 1) => void;
    softDrop: () => void;
    hardDrop: () => void;
    hold: () => void;
  };
};

const newGame = () => createBlocksGame(Math.random);

export const useBlocksStore = create<
  TBlocksStateType,
  [['zustand/persist', unknown], ['zustand/immer', unknown]]
>(
  persist(
    immer((set) => {
      function restart(state: TBlocksStateType) {
        state.game = newGame();
        state.status = 'ready';
        state.isNewBest = false;
      }

      /** Runs a game rule, only while playing, and follows up on the score and the outcome. */
      function play(rule: (game: TBlocksGameState) => TBlocksGameState) {
        set((state) => {
          if (state.status !== 'playing') return;
          // The rules are pure functions over plain objects, so they get the undrafted game.
          const game = rule(useBlocksStore.getState().game);
          state.game = game;
          if (game.score > state.bestScore) {
            state.bestScore = game.score;
            state.isNewBest = true;
          }
          if (game.outcome === 'over') state.status = 'over';
        });
      }

      return {
        bestScore: 0,
        status: 'ready',
        game: newGame(),
        isNewBest: false,
        fn: {
          toggle: () => {
            set((state) => {
              if (state.status === 'ready' || state.status === 'paused') state.status = 'playing';
              else if (state.status === 'playing') state.status = 'paused';
              else restart(state);
            });
          },
          pause: () => {
            set((state) => {
              if (state.status === 'playing') state.status = 'paused';
            });
          },
          reset: () => {
            set(restart);
          },
          tick: (elapsed) => play((game) => advanceBlocks(game, elapsed, Math.random)),
          move: (dx) => play((game) => movePiece(game, dx)),
          rotate: (turn) => play((game) => rotatePiece(game, turn)),
          softDrop: () => play(softDrop),
          hardDrop: () => play((game) => hardDrop(game, Math.random)),
          hold: () => play((game) => holdPiece(game, Math.random)),
        },
      };
    }),
    {
      name: 'experiment.blocks',
      version: 1,
      // A game in progress is not saved: only the record is.
      partialize: ({ bestScore }) => ({ bestScore }),
    }
  )
);
