import { lazyMessages } from '../../lazy';
import type { TSudokuMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const sudokuMessages = lazyMessages<TSudokuMessages>({
  en: () => import('./en').then((module) => module.sudokuEn),
  vi: () => import('./vi').then((module) => module.sudokuVi),
});
