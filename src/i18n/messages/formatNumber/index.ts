import { defineMessages } from '../../define';
import { formatNumberEn } from './en';
import type { TFormatNumberMessages } from './type';
import { formatNumberVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const formatNumberMessages = defineMessages<TFormatNumberMessages>({
  en: formatNumberEn,
  vi: formatNumberVi,
});
