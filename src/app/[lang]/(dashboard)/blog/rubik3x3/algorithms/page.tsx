import { Metadata } from 'next';
import CssBreadcrumbs from 'src/components/CssBreadcrumbs';
import { RUBIK_BASE } from 'src/configs/blog.config';
import { blogMessages } from 'src/i18n/messages/blog';
import { getLocale, getMessages } from 'src/i18n/server';
import { TCaseKind } from 'src/services/rubik/search.utils';
import AlgorithmsView from 'src/views/Rubik3x3View/AlgorithmsView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { rubik }] = await Promise.all([getLocale(), getMessages(blogMessages)]);
  return pageMetadata({
    locale,
    path: `${RUBIK_BASE}/algorithms`,
    title: rubik.algorithmsTitle,
    description: rubik.algorithmsDescription,
  });
}

const KINDS: Array<TCaseKind> = ['oll', 'pll', 'f2l'];

export default async function Algorithms({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const [{ q, type }, { title, rubik }] = await Promise.all([
    searchParams,
    getMessages(blogMessages),
  ]);

  return (
    <div className="container py-4 pb-20">
      <CssBreadcrumbs
        configs={[
          { label: title, link: '/blog' },
          { label: rubik.title, link: RUBIK_BASE },
          { label: rubik.algorithmsBreadcrumb },
        ]}
        className="mb-4"
      />
      <AlgorithmsView query={q} kind={KINDS.find((kind) => kind === type)} />
    </div>
  );
}
