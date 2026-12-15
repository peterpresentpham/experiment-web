import { lazyMessages } from '../../lazy';
import type { TMermaidMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const mermaidMessages = lazyMessages<TMermaidMessages>({
  en: () => import('./en').then((module) => module.mermaidEn),
  vi: () => import('./vi').then((module) => module.mermaidVi),
});
