import { lazyMessages } from '../../lazy';
import type { TFormatNumberMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const formatNumberMessages = lazyMessages<TFormatNumberMessages>({
  en: () => import('./en').then((module) => module.formatNumberEn),
  vi: () => import('./vi').then((module) => module.formatNumberVi),
});
