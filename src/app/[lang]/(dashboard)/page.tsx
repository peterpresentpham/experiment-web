import { Metadata } from 'next';
import { commonMessages } from 'src/i18n/messages/common';
import { getLocale, getMessages } from 'src/i18n/server';
import { pageMetadata } from 'src/services/seo';
import HomeView from 'src/views/HomeView';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { site }] = await Promise.all([getLocale(), getMessages(commonMessages)]);
  return pageMetadata({ locale, path: '/', ...site, isFullTitle: true });
}

export default function Home() {
  return <HomeView />;
}
