import { defineMessages } from '../../define';
import { snakeEn } from './en';
import type { TSnakeMessages } from './type';
import { snakeVi } from './vi';

// Both locales, for Server Components. Client code imports from './client' instead.
export const snakeMessages = defineMessages<TSnakeMessages>({ en: snakeEn, vi: snakeVi });
