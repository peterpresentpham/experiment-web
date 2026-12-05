import { lazyMessages } from '../../lazy';
import type { TCaroMessages } from './en';

// For Client Components: the browser only downloads the active locale.
export const caroMessages = lazyMessages<TCaroMessages>({
  en: () => import('./en').then((module) => module.caroEn),
  vi: () => import('./vi').then((module) => module.caroVi),
});
