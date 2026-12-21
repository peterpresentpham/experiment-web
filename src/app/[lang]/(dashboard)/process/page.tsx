import { Metadata } from 'next';
import { processMessages } from 'src/i18n/messages/process';
import { getLocale, getMessages } from 'src/i18n/server';
import ProcessView from 'src/views/ProcessView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { meta }] = await Promise.all([getLocale(), getMessages(processMessages)]);
  return pageMetadata({ locale, path: '/process', ...meta });
}

export default function Process() {
  return (
    <div className="container pt-1 pb-0">
      <ProcessView />
    </div>
  );
}
