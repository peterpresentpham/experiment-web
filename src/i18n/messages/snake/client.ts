import { lazyMessages } from '../../lazy';
import type { TSnakeMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const snakeMessages = lazyMessages<TSnakeMessages>({
  en: () => import('./en').then((module) => module.snakeEn),
  vi: () => import('./vi').then((module) => module.snakeVi),
});
