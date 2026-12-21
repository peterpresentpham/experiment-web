import { Metadata } from 'next';
import dynamic from 'next/dynamic';
import CssBreadcrumbs from 'src/components/CssBreadcrumbs';
import MathJaxProvider from 'src/components/MathJaxProvider';
import ThesisLoading from 'src/components/Thesis/ThesisLoading';
import { blogMessages } from 'src/i18n/messages/blog';
import { getLocale, getMessages } from 'src/i18n/server';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, { thesis }] = await Promise.all([getLocale(), getMessages(blogMessages)]);
  return pageMetadata({
    locale,
    path: '/blog/master-thesis',
    title: thesis.metaTitle,
    description: thesis.metaDescription,
    // The thesis's own title, already long.
    isFullTitle: true,
  });
}

const MasterThesisView = dynamic(() => import('src/views/MasterThesisView'), {
  loading: () => <ThesisLoading />,
});

export default async function MasterThesis() {
  const { title, home, thesis } = await getMessages(blogMessages);

  return (
    <div className="container py-4">
      <CssBreadcrumbs
        className="mb-4"
        configs={[
          { label: home, link: '/' },
          { label: title, link: '/blog' },
          { label: thesis.breadcrumb },
        ]}
      />
      {/* The thesis itself is only written in English. */}
      {/* Only the thesis has formulas: MathJax is downloaded here and nowhere else. */}
      <div lang="en">
        <MathJaxProvider>
          <MasterThesisView />
        </MathJaxProvider>
      </div>
    </div>
  );
}
