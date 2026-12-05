import type { TCaroExampleId, TCaroLevel, TCaroSectionId } from 'src/configs/caroGuide.config';

type TSection = {
  title: string;
  body: Array<string>;
  bullets?: Array<string>;
  tip?: { title: string; text: string };
};

type TExampleText = { title: string; caption: string };

export type TCaroGuideMessages = {
  title: string;
  intro: string;
  levels: Record<TCaroLevel, { label: string; hint: string }>;
  howTo: string;
  board: {
    play: string;
    pause: string;
    replay: string;
    toStart: string;
    toEnd: string;
    stepBack: string;
    stepForward: string;
    position: (move: number, total: number) => string;
    start: string;
    x: string;
    o: string;
    cell: (name: string, stone: string, move?: number) => string;
  };
  sections: Record<TCaroSectionId, TSection>;
  examples: Record<TCaroExampleId, TExampleText>;
  playLink: string;
  sourcesTitle: string;
  // Same order as `SOURCE_URLS` in the view.
  sources: Array<string>;
};
