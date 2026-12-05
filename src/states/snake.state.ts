import { createSnakeGame, isOpposite, stepSnake, turnSnake } from 'src/services/snake/game.utils';
import {
  TSnakeDirection,
  TSnakeGameState,
  TSnakeSpeed,
  TSnakeWallMode,
} from 'src/types/snake.type';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export type TSnakeStatus = 'ready' | 'playing' | 'paused' | 'over' | 'won';

type TSnakeStateType = {
  speed: TSnakeSpeed;
  wallMode: TSnakeWallMode;
  /** Best score per `speed:wallMode`. */
  bestScores: Record<string, number>;
  status: TSnakeStatus;
  game: TSnakeGameState;
  /** Whether the current game has beaten the best score it started with. */
  isNewBest: boolean;
  fn: {
    setSpeed: (speed: TSnakeSpeed) => void;
    setWallMode: (wallMode: TSnakeWallMode) => void;
    /** Starts, pauses or resumes; after a finished game it sets up the next one. */
    toggle: () => void;
    pause: () => void;
    /** Steers; on a fresh board it also starts the game. */
    turn: (direction: TSnakeDirection) => void;
    tick: () => void;
    reset: () => void;
  };
};

export function bestScoreKey(speed: TSnakeSpeed, wallMode: TSnakeWallMode) {
  return `${speed}:${wallMode}`;
}

const newGame = (wallMode: TSnakeWallMode) => createSnakeGame({ wallMode, random: Math.random });

/** Settings are locked while a game is in progress, so a score belongs to one configuration. */
export const isSnakeInProgress = (status: TSnakeStatus) =>
  status === 'playing' || status === 'paused';

export const useSnakeStore = create<
  TSnakeStateType,
  [['zustand/persist', unknown], ['zustand/immer', unknown]]
>(
  persist(
    immer((set) => {
      function restart(state: TSnakeStateType) {
        state.game = newGame(state.wallMode);
        state.status = 'ready';
        state.isNewBest = false;
      }

      function start(state: TSnakeStateType) {
        // The board may predate the saved settings, which are restored after it is created.
        state.game.wallMode = state.wallMode;
        state.status = 'playing';
      }

      return {
        speed: 'normal',
        wallMode: 'solid',
        bestScores: {},
        status: 'ready',
        game: newGame('solid'),
        isNewBest: false,
        fn: {
          setSpeed: (speed) => {
            set((state) => {
              if (isSnakeInProgress(state.status)) return;
              state.speed = speed;
              restart(state);
            });
          },
          setWallMode: (wallMode) => {
            set((state) => {
              if (isSnakeInProgress(state.status)) return;
              state.wallMode = wallMode;
              restart(state);
            });
          },
          toggle: () => {
            set((state) => {
              if (state.status === 'ready') start(state);
              else if (state.status === 'playing') state.status = 'paused';
              else if (state.status === 'paused') state.status = 'playing';
              else restart(state);
            });
          },
          pause: () => {
            set((state) => {
              if (state.status === 'playing') state.status = 'paused';
            });
          },
          turn: (direction) => {
            set((state) => {
              if (state.status === 'ready') {
                if (isOpposite(direction, state.game.direction)) return;
                start(state);
              }
              if (state.status !== 'playing') return;
              state.game = turnSnake(state.game, direction);
            });
          },
          tick: () => {
            set((state) => {
              if (state.status !== 'playing') return;
              const game = stepSnake(state.game, Math.random);
              state.game = game;
              const key = bestScoreKey(state.speed, state.wallMode);
              if (game.score > (state.bestScores[key] ?? 0)) {
                state.bestScores[key] = game.score;
                state.isNewBest = true;
              }
              if (game.outcome === 'dead') state.status = 'over';
              else if (game.outcome === 'full') state.status = 'won';
            });
          },
          reset: () => {
            set(restart);
          },
        },
      };
    }),
    {
      name: 'experiment.snake',
      version: 1,
      // A game in progress is not saved: only the settings and the records are.
      partialize: ({ speed, wallMode, bestScores }) => ({ speed, wallMode, bestScores }),
    }
  )
);
