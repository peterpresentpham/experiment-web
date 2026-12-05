import { lazyMessages } from '../../lazy';
import type { TCommonMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const commonMessages = lazyMessages<TCommonMessages>({
  en: () => import('./en').then((module) => module.commonEn),
  vi: () => import('./vi').then((module) => module.commonVi),
});
