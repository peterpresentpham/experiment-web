import { defineMessages } from '../../define';
import { sudokuEn } from './en';
import type { TSudokuMessages } from './type';
import { sudokuVi } from './vi';

export type { TSudokuExplainContext } from './type';

// Both locales, for Server Components. Client code imports from './client' instead.
export const sudokuMessages = defineMessages<TSudokuMessages>({ en: sudokuEn, vi: sudokuVi });
