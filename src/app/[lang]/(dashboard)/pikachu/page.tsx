import { Metadata } from 'next';
import { pikachuMessages } from 'src/i18n/messages/pikachu';
import { getLocale, getMessages } from 'src/i18n/server';
import PikachuView from 'src/views/PikachuView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { meta }] = await Promise.all([getLocale(), getMessages(pikachuMessages)]);
  return pageMetadata({ locale, path: '/pikachu', ...meta });
}

export default function Pikachu() {
  return <PikachuView />;
}
