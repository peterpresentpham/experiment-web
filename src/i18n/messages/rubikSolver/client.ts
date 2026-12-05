import { lazyMessages } from '../../lazy';
import type { TRubikSolverMessages } from './type';

// For Client Components: the browser only downloads the active locale.
export const rubikSolverMessages = lazyMessages<TRubikSolverMessages>({
  en: () => import('./en').then((module) => module.rubikSolverEn),
  vi: () => import('./vi').then((module) => module.rubikSolverVi),
});
