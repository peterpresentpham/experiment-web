import { lazyMessages } from '../../lazy';
import type { TBlogMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const blogMessages = lazyMessages<TBlogMessages>({
  en: () => import('./en').then((module) => module.blogEn),
  vi: () => import('./vi').then((module) => module.blogVi),
});
