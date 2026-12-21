import { Metadata } from 'next';
import { snakeMessages } from 'src/i18n/messages/snake';
import { getLocale, getMessages } from 'src/i18n/server';
import SnakeView from 'src/views/SnakeView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { meta }] = await Promise.all([getLocale(), getMessages(snakeMessages)]);
  return pageMetadata({ locale, path: '/snake', ...meta });
}

export default function Snake() {
  return <SnakeView />;
}
