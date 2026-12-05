import { defineMessages } from '../../define';
import { caroGuideEn } from './en';
import type { TCaroGuideMessages } from './type';
import { caroGuideVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const caroGuideMessages = defineMessages<TCaroGuideMessages>({
  en: caroGuideEn,
  vi: caroGuideVi,
});
