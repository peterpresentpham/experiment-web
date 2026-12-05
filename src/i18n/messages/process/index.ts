import { defineMessages } from '../../define';
import { processEn } from './en';
import type { TProcessMessages } from './type';
import { processVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const processMessages = defineMessages<TProcessMessages>({ en: processEn, vi: processVi });
