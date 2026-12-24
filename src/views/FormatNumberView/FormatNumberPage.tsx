import { Metadata } from 'next';
import { ReactNode } from 'react';
import CssBreadcrumbs from 'src/components/CssBreadcrumbs';
import { Separator } from 'src/components/shadcn/separator';
import { FORMAT_NUMBER_BASE, FORMAT_NUMBER_PAGES } from 'src/configs/blog.config';
import { blogMessages } from 'src/i18n/messages/blog';
import { getLocale, getMessages } from 'src/i18n/server';
import { pageMetadata } from 'src/services/seo';

type TSlug = (typeof FORMAT_NUMBER_PAGES)[number]['slug'];

const findPage = (slug: TSlug) => FORMAT_NUMBER_PAGES.find((item) => item.slug === slug)!;

export async function formatNumberMetadata(slug: TSlug): Promise<Metadata> {
  const [locale, { formatNumber }] = await Promise.all([getLocale(), getMessages(blogMessages)]);
  return pageMetadata({
    locale,
    path: `${FORMAT_NUMBER_BASE}/${slug}`,
    title: `${formatNumber.pages[findPage(slug).slug]} | ${formatNumber.title}`,
    description: formatNumber.descriptions[slug],
  });
}

type TProps = { slug: TSlug; children: ReactNode };

/** The breadcrumbs and divider shared by the pages of the format-number docs. */
export default async function FormatNumberPage({ slug, children }: TProps) {
  const { title, formatNumber } = await getMessages(blogMessages);

  return (
    <>
      <CssBreadcrumbs
        configs={[
          { label: title, link: '/blog' },
          { label: formatNumber.title, link: FORMAT_NUMBER_BASE },
          { label: findPage(slug).label },
        ]}
      />
      <Separator className="my-2" />
      <h1 className="mt-4 text-3xl font-bold">{formatNumber.pages[findPage(slug).slug]}</h1>
      {children}
    </>
  );
}
