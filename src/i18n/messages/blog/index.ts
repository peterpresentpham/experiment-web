import { defineMessages } from '../../define';
import { blogEn } from './en';
import type { TBlogMessages } from './type';
import { blogVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const blogMessages = defineMessages<TBlogMessages>({ en: blogEn, vi: blogVi });
