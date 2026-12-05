import { TBlockKind } from 'src/types/blocks.type';

export type TBlocksMessages = {
  meta: { title: string; description: string };
  title: string;
  status: {
    score: (score: number) => string;
    lines: (lines: number) => string;
    level: (level: number) => string;
    best: (score: number) => string;
    over: (score: number) => string;
    newBest: string;
  };
  overlay: { ready: string; paused: string; over: string };
  actions: { start: string; pause: string; resume: string };
  board: { label: (lines: number, score: number) => string };
  preview: {
    hold: string;
    next: string;
    holdLabel: (kind: TBlockKind | null) => string;
    nextLabel: (kinds: TBlockKind[]) => string;
  };
  pad: {
    label: string;
    left: string;
    right: string;
    down: string;
    rotate: string;
    drop: string;
    hold: string;
  };
  instruction: { title: string; rules: string[]; controls: string[] };
};
