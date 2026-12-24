import { TSound } from 'src/types/global';

type TNavText = { title: string; description: string; tag: string };

export type TCommonMessages = {
  /** The home page's title, shown as it is, and the site's description. */
  site: { title: string; description: string };
  nav: {
    caro: TNavText;
    pikachu: TNavText;
    sudoku: TNavText;
    snake: TNavText;
    blocks: TNavText;
    blog: TNavText;
    process: TNavText;
    mermaid: TNavText;
  };
  header: {
    homeLabel: string;
    mainNav: string;
    mobileNav: string;
    openMenu: string;
    menu: string;
    menuDescription: string;
    home: string;
  };
  home: {
    intro: string;
    source: string;
    portfolio: string;
    games: string;
    tools: string;
    reading: string;
    continue: string;
    /** What a game in progress is like, shown under its name. */
    saved: {
      moves: (count: number) => string;
      score: (score: number) => string;
      time: (time: string) => string;
    };
    record: (score: number) => string;
  };
  notFound: { title: string; description: string; back: string };
  error: { title: string; description: string; retry: string };
  loading: string;
  settings: {
    open: string;
    title: string;
    language: string;
    theme: string;
    themes: { system: string; light: string; dark: string };
    toggleTheme: string;
    sound: string;
    mute: string;
    unmute: string;
    backgroundMute: string;
    backgroundUnmute: string;
    effectsVolume: string;
    musicVolume: string;
    preview: string;
    samples: Record<Exclude<TSound, TSound.BACKGROUND>, string>;
  };
  actions: {
    save: string;
    cancel: string;
    newGame: string;
    undo: string;
    config: string;
    instructions: string;
    copy: string;
    copied: string;
  };
  languageNames: { en: string; vi: string };
  ui: {
    close: string;
    onThisPage: string;
    showLess: string;
    showMore: (size: string) => string;
    breadcrumb: string;
    pagination: string;
    previous: string;
    next: string;
    previousPage: string;
    nextPage: string;
    morePages: string;
  };
};
