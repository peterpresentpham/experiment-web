import { Metadata } from 'next';
import CssBreadcrumbs from 'src/components/CssBreadcrumbs';
import { RUBIK_BASE } from 'src/configs/blog.config';
import { blogMessages } from 'src/i18n/messages/blog';
import { rubikSolverMessages } from 'src/i18n/messages/rubikSolver';
import { getLocale, getMessages } from 'src/i18n/server';
import SolverView from 'src/views/Rubik3x3View/solver/SolverView';
import { pageMetadata } from 'src/services/seo';

export async function generateMetadata(): Promise<Metadata> {
  const [locale, solver] = await Promise.all([getLocale(), getMessages(rubikSolverMessages)]);
  return pageMetadata({
    locale,
    path: `${RUBIK_BASE}/solver`,
    title: solver.metaTitle,
    description: solver.description,
  });
}

export default async function RubikSolver() {
  const [{ title, rubik }, solver] = await Promise.all([
    getMessages(blogMessages),
    getMessages(rubikSolverMessages),
  ]);
  return (
    <div className="container py-4 pb-20">
      <CssBreadcrumbs
        configs={[
          { label: title, link: '/blog' },
          { label: rubik.title, link: RUBIK_BASE },
          { label: solver.breadcrumb },
        ]}
        className="mb-4"
      />
      <SolverView />
    </div>
  );
}
