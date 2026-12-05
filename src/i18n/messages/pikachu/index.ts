import { defineMessages } from '../../define';
import { pikachuEn } from './en';
import type { TPikachuMessages } from './type';
import { pikachuVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const pikachuMessages = defineMessages<TPikachuMessages>({ en: pikachuEn, vi: pikachuVi });
