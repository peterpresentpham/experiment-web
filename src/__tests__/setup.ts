import { LOCALES } from 'src/i18n/config';
import { blocksMessages } from 'src/i18n/messages/blocks/client';
import { blogMessages } from 'src/i18n/messages/blog/client';
import { caroMessages } from 'src/i18n/messages/caro/client';
import { caroGuideMessages } from 'src/i18n/messages/caroGuide/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { formatNumberMessages } from 'src/i18n/messages/formatNumber/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { processMessages } from 'src/i18n/messages/process/client';
import { rubikSolverMessages } from 'src/i18n/messages/rubikSolver/client';
import { snakeMessages } from 'src/i18n/messages/snake/client';
import { sudokuMessages } from 'src/i18n/messages/sudoku/client';
import { beforeAll, vi } from 'vitest';

/**
 * Vitest setup file.
 * Mocks Next.js modules that are not compatible with Vitest (e.g., next/font/google).
 */

// Mock next/font/google to prevent "is not a function" error in tests
// that import modules transitively depending on this.
vi.mock('next/font/google', () => ({
  Be_Vietnam_Pro: () => ({
    className: 'mock-be-vietnam-pro',
    variable: '--font-be-vietnam-pro',
    style: { fontFamily: 'mock' },
  }),
  Fira_Code: () => ({
    className: 'mock-fira-code',
    variable: '--font-fira-code',
    style: { fontFamily: 'mock' },
  }),
}));

// Client messages download per locale; loading them up front lets components render synchronously.
beforeAll(async () => {
  const features = [
    blocksMessages,
    blogMessages,
    caroMessages,
    caroGuideMessages,
    commonMessages,
    formatNumberMessages,
    mermaidMessages,
    pikachuMessages,
    processMessages,
    rubikSolverMessages,
    snakeMessages,
    sudokuMessages,
  ];
  await Promise.all(features.flatMap((messages) => LOCALES.map((locale) => messages.load(locale))));
});
