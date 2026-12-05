import { lazyMessages } from '../../lazy';
import type { TPikachuMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const pikachuMessages = lazyMessages<TPikachuMessages>({
  en: () => import('./en').then((module) => module.pikachuEn),
  vi: () => import('./vi').then((module) => module.pikachuVi),
});
