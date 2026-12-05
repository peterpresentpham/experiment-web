import { TSnakeDirection, TSnakeSpeed, TSnakeWallMode } from 'src/types/snake.type';

export type TSnakeMessages = {
  meta: { title: string; description: string };
  title: string;
  settings: { speed: string; walls: string };
  speeds: Record<TSnakeSpeed, string>;
  wallModes: Record<TSnakeWallMode, string>;
  status: {
    score: (score: number) => string;
    best: (score: number) => string;
    over: (score: number) => string;
    won: (score: number) => string;
    newBest: string;
  };
  overlay: { ready: string; paused: string; over: string; won: string };
  actions: { start: string; pause: string; resume: string };
  board: { label: (length: number, score: number) => string };
  pad: Record<TSnakeDirection, string> & { label: string };
  instruction: { title: string; rules: string[]; controls: string[] };
};
