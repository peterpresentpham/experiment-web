import { TBlockKind } from 'src/types/blocks.type';

export type TBlocksMessages = {
  meta: { title: string; description: string };
  title: string;
  status: {
    over: (score: number) => string;
    newBest: string;
  };
  /** Captions of the numbers beside the board. */
  labels: { score: string; lines: string; level: string; best: string };
  overlay: { ready: string; readyTouch: string; paused: string };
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
