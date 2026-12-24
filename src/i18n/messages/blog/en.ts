import type { TBlogMessages } from './type';

export const blogEn: TBlogMessages = {
  meta: {
    title: 'Blog: Rubik, chess, caro and programming',
    description:
      'Leveled guides to the Rubik 3x3, chess and caro, docs for a number formatting library, and a thesis on account abstraction wallets with zero-knowledge proofs.',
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
    contents: 'Contents',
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
    descriptions: {
      'getting-started':
        'Install @peter-present/format-number, a zero-dependency JavaScript and TypeScript library that formats numbers of any size with string-based arithmetic.',
      round:
        "round() in @peter-present/format-number: round a number, string or bigint to a set precision, with half, up, down, truncate or banker's rounding.",
      compact:
        'compact() in @peter-present/format-number: turn large numbers into short readable strings such as 1.2K, 3.4M or 5B, with rounding.',
      io: 'parseNum() and the zero helpers of @peter-present/format-number: read currencies, commas, underscores and scientific notation into a plain decimal string.',
      notation:
        'Scientific (1.23e+5) and subscript (0.0₄123) notation in @peter-present/format-number, for very large and very small numbers.',
      format:
        'FN(), the chainable API of @peter-present/format-number: round, compact, add a prefix or suffix and pick a notation in one readable chain.',
      types:
        'The TypeScript types of @peter-present/format-number: NumberType, RoundingMode, the rounding and formatting configs and the FN interface.',
    },
  },
  chess: {
    title: 'Chess',
    metaTitle: 'Learn chess: rules, openings and tactics',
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
    metaTitle: 'How to solve the Rubik cube 3x3',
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
