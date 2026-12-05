import { lazyMessages } from '../../lazy';
import type { TCaroGuideMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const caroGuideMessages = lazyMessages<TCaroGuideMessages>({
  en: () => import('./en').then((module) => module.caroGuideEn),
  vi: () => import('./vi').then((module) => module.caroGuideVi),
});
