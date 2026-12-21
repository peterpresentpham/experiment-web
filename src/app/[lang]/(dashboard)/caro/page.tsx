import { Metadata } from 'next';
import { caroMessages } from 'src/i18n/messages/caro';
import { getLocale, getMessages } from 'src/i18n/server';
import CaroView from 'src/views/CaroView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { meta }] = await Promise.all([getLocale(), getMessages(caroMessages)]);
  return pageMetadata({ locale, path: '/caro', ...meta });
}

export default function Caro() {
  return <CaroView />;
}
