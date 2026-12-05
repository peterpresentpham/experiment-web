import { defineMessages } from '../../define';
import { rubikSolverEn } from './en';
import type { TRubikSolverMessages } from './type';
import { rubikSolverVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const rubikSolverMessages = defineMessages<TRubikSolverMessages>({
  en: rubikSolverEn,
  vi: rubikSolverVi,
});
