import { defineMessages } from '../../define';
import { commonEn } from './en';
import type { TCommonMessages } from './type';
import { commonVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const commonMessages = defineMessages<TCommonMessages>({ en: commonEn, vi: commonVi });
