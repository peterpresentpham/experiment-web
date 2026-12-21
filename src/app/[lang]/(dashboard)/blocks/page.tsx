import { Metadata } from 'next';
import { blocksMessages } from 'src/i18n/messages/blocks';
import { getLocale, getMessages } from 'src/i18n/server';
import BlocksView from 'src/views/BlocksView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { meta }] = await Promise.all([getLocale(), getMessages(blocksMessages)]);
  return pageMetadata({ locale, path: '/blocks', ...meta });
}

export default function Blocks() {
  return <BlocksView />;
}
