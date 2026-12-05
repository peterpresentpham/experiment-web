import { TPikachuImg, TPikachuTransform } from 'src/types/pikachu.type';

export type TPikachuMessages = {
  meta: { title: string; description: string };
  title: string;
  transforms: Record<TPikachuTransform, string>;
  round: (round: number, transform: string) => string;
  randomType: (transform: string) => string;
  hint: string;
  changeBoard: string;
  outOfMove: string;
  win: string;
  piece: (value: number, row: number, column: number) => string;
  config: {
    title: string;
    board: string;
    imageType: string;
    imageSets: Record<TPikachuImg, string>;
    lines: string;
    rounds: string;
    roundsHint: string;
    roundsRandomHint: string;
    unusedHint: string;
    reset: string;
    removeRound: string;
    gameType: string;
    normal: string;
    normalHint: string;
    randomBoard: string;
    randomBoardHint: string;
    extra: string;
    stacked: string;
    stackedHint: string;
  };
  instruction: { title: string };
};
