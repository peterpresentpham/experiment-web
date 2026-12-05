import { lazyMessages } from '../../lazy';
import type { TBlocksMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const blocksMessages = lazyMessages<TBlocksMessages>({
  en: () => import('./en').then((module) => module.blocksEn),
  vi: () => import('./vi').then((module) => module.blocksVi),
});
