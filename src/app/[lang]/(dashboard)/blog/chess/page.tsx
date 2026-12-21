import { Metadata } from 'next';
import CssBreadcrumbs from 'src/components/CssBreadcrumbs';
import { blogMessages } from 'src/i18n/messages/blog';
import { getLocale, getMessages } from 'src/i18n/server';
import GuideView from 'src/views/ChessView/GuideView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { chess }] = await Promise.all([getLocale(), getMessages(blogMessages)]);
  return pageMetadata({
    locale,
    path: '/blog/chess',
    title: chess.metaTitle,
    description: chess.description,
  });
}

export default async function Chess({
  searchParams,
}: {
  searchParams: Promise<{ level?: string }>;
}) {
  const [{ level }, { title, chess }] = await Promise.all([
    searchParams,
    getMessages(blogMessages),
  ]);
  return (
    <div className="container py-4 pb-20">
      <CssBreadcrumbs
        configs={[{ label: title, link: '/blog' }, { label: chess.title }]}
        className="mb-4"
      />
      <GuideView level={level} />
    </div>
  );
}
