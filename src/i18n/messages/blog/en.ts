import type { TBlogMessages } from './type';

export const blogEn: TBlogMessages = {
  meta: {
    title: 'Blog',
    description:
      'Notes on zero-knowledge proofs, account abstraction, a number formatting library and solving the Rubik cube.',
  },
  title: 'Blog',
  intro: 'Long-form writing and library documentation moved over from my old blog.',
  home: 'Home',
  topics: {
    thesis: {
      title: 'Master thesis',
      description:
        'Account abstraction wallet with social recovery based on zero-knowledge proofs, written as a web book.',
    },
    formatNumber: {
      title: 'Format number',
      description: 'Documentation for @peter-present/format-number, a number formatting library.',
    },
    rubik: {
      title: 'Rubik 3x3',
      description:
        'Learn to solve the 3x3 cube in three levels: beginner, intermediate and advanced. All 57 OLL, 21 PLL and 41 F2L cases, with diagrams.',
    },
    chess: {
      title: 'Chess',
      description:
        'Learn chess from scratch: the rules, how every piece moves, openings, tactics and endgames, with 3D boards that play each example.',
    },
    caro: {
      title: 'Caro',
      description:
        'Learn caro (five in a row) under the blocked-ends rule: the shapes, double threats and VCF, and what the Hell level engine taught us about openings.',
    },
  },
  thesis: {
    metaTitle: 'Account Abstraction Wallet with Social Recovery based on Zero-Knowledge Proof',
    metaDescription:
      'Master thesis on an account abstraction wallet with social recovery using zero-knowledge proofs.',
    breadcrumb: 'Master thesis',
    loading: 'Loading thesis...',
  },
  formatNumber: {
    title: 'Format number',
    docs: 'Documentation',
    pages: {
      'getting-started': 'Getting started',
      round: 'Round',
      compact: 'Compact',
      io: 'IO',
      notation: 'Notation',
      format: 'Format',
      types: 'Types',
    },
  },
  chess: {
    title: 'Chess',
    description:
      'A leveled guide to chess: the rules, how every piece moves, then openings, tactics and endgames, with 3D boards.',
  },
  caro: {
    title: 'Learn caro',
    description:
      'A leveled guide to caro (five in a row) with the blocked-ends rule: shapes, defence, double threats, VCF, and openings from the Hell level engine.',
  },
  rubik: {
    title: 'Rubik 3x3',
    description:
      'A leveled guide to solving the 3x3 cube: beginner, intermediate and advanced. Full OLL, PLL and F2L, with diagrams.',
    algorithmsTitle: 'Rubik 3x3 | Algorithm lookup',
    algorithmsDescription:
      'Search every Rubik 3x3 OLL, PLL and F2L case by name, number or moves, with a picture and algorithms for each.',
    algorithmsBreadcrumb: 'Algorithm lookup',
    player: {
      show: 'Watch in 3D',
      hide: 'Hide 3D',
      loading: 'Loading the 3D cube...',
      error: 'The 3D cube could not load.',
      play: 'Play',
      pause: 'Pause',
      replay: 'Play again',
      toStart: 'To the start',
      toEnd: 'To the end',
      stepBack: 'Previous move',
      stepForward: 'Next move',
      progress: 'Progress',
      speed: 'Speed',
      moves: 'Moves',
    },
  },
};
