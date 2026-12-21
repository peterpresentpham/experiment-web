import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CssBreadcrumbs from 'src/components/CssBreadcrumbs';
import { RUBIK_BASE } from 'src/configs/blog.config';
import { RUBIK_BOOK } from 'src/configs/rubikBook.config';
import { blogMessages } from 'src/i18n/messages/blog';
import { rubikBookMessages } from 'src/i18n/messages/rubikBook';
import { getLocale, getMessages } from 'src/i18n/server';
import { chapterSlug } from 'src/services/rubik/book.utils';
import GuideView from 'src/views/Rubik3x3View/GuideView';
import { pageMetadata } from 'src/services/seo';

type TProps = { params: Promise<{ chapter: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return RUBIK_BOOK.map(chapterSlug)
    .filter(Boolean)
    .map((chapter) => ({ chapter }));
}

async function findChapter(params: TProps['params']) {
  const { chapter } = await params;
  return RUBIK_BOOK.find((entry) => chapterSlug(entry) === chapter) ?? notFound();
}

export async function generateMetadata({ params }: TProps): Promise<Metadata> {
  const [chapter, locale, { rubik }] = await Promise.all([
    findChapter(params),
    getLocale(),
    getMessages(blogMessages),
  ]);
  const book = rubikBookMessages[locale];
  return pageMetadata({
    locale,
    path: `${RUBIK_BASE}/${chapterSlug(chapter)}`,
    title: `${book.chapters[chapter.id]} | ${rubik.title}`,
    description: book.chapterDescriptions[chapter.id],
  });
}

export default async function RubikChapter({ params }: TProps) {
  const [{ id }, locale, { title, rubik }] = await Promise.all([
    findChapter(params),
    getLocale(),
    getMessages(blogMessages),
  ]);

  return (
    <div className="container py-4 pb-20">
      <CssBreadcrumbs
        configs={[
          { label: title, link: '/blog' },
          { label: rubik.title, link: RUBIK_BASE },
          { label: rubikBookMessages[locale].chapters[id] },
        ]}
        className="mb-4"
      />
      <GuideView chapterId={id} />
    </div>
  );
}
