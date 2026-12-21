import { Metadata } from 'next';
import { sudokuMessages } from 'src/i18n/messages/sudoku';
import { getLocale, getMessages } from 'src/i18n/server';
import SudokuView from 'src/views/SudokuView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { meta }] = await Promise.all([getLocale(), getMessages(sudokuMessages)]);
  return pageMetadata({ locale, path: '/sudoku', ...meta });
}

export default function Sudoku() {
  return <SudokuView />;
}
