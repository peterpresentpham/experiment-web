import { defineMessages } from '../../define';
import { caroEn } from './en';
import type { TCaroMessages } from './en';
import { caroVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const caroMessages = defineMessages<TCaroMessages>({ en: caroEn, vi: caroVi });
