import { lazyMessages } from '../../lazy';
import type { TProcessMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const processMessages = lazyMessages<TProcessMessages>({
  en: () => import('./en').then((module) => module.processEn),
  vi: () => import('./vi').then((module) => module.processVi),
});
