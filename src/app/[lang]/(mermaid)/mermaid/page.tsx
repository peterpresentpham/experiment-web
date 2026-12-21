import { Metadata } from 'next';
import { mermaidMessages } from 'src/i18n/messages/mermaid';
import { getLocale, getMessages } from 'src/i18n/server';
import MermaidView from 'src/views/MermaidView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { meta }] = await Promise.all([getLocale(), getMessages(mermaidMessages)]);
  return pageMetadata({ locale, path: '/mermaid', ...meta });
}

export default function Mermaid() {
  return <MermaidView />;
}
