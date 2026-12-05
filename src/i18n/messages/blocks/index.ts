import { defineMessages } from '../../define';
import { blocksEn } from './en';
import type { TBlocksMessages } from './type';
import { blocksVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const blocksMessages = defineMessages<TBlocksMessages>({ en: blocksEn, vi: blocksVi });
