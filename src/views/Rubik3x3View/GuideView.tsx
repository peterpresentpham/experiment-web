import { ComponentType } from 'react';
import ReadingProgress from 'src/components/article/ReadingProgress';
import { RUBIK_BASE } from 'src/configs/blog.config';
import { rubikBookMessages } from 'src/i18n/messages/rubikBook';
import { rubikSolverMessages } from 'src/i18n/messages/rubikSolver';
import { getLocale, getMessages } from 'src/i18n/server';
import ChapterPager from './ChapterPager';
import BasicsChapter from './chapters/BasicsChapter';
import CrossChapter from './chapters/CrossChapter';
import F2lChapter from './chapters/F2lChapter';
import HandsChapter from './chapters/HandsChapter';
import { getBookToc } from './chapters/headings';
import LblChapter from './chapters/LblChapter';
import OllChapter from './chapters/OllChapter';
import PathChapter from './chapters/PathChapter';
import PlanChapter from './chapters/PlanChapter';
import PllChapter from './chapters/PllChapter';
import SkillsChapter from './chapters/SkillsChapter';
import RubikToc from './RubikToc';

/** Body of each chapter, by its id in `RUBIK_BOOK`. */
const CHAPTERS: Record<string, ComponentType> = {
  path: PathChapter,
  basics: BasicsChapter,
  hands: HandsChapter,
  lbl: LblChapter,
  cross: CrossChapter,
  f2l: F2lChapter,
  oll: OllChapter,
  pll: PllChapter,
  skills: SkillsChapter,
  plan: PlanChapter,
};

/** One chapter of the Rubik guide, with the contents drawer and links to its neighbours. */
export default async function GuideView({ chapterId }: { chapterId: string }) {
  const [locale, toc, solver] = await Promise.all([
    getLocale(),
    getBookToc(),
    getMessages(rubikSolverMessages),
  ]);
  const { title, contents, contentsOpen, lookup, previous, next } = rubikBookMessages[locale];
  const index = toc.findIndex((chapter) => chapter.id === chapterId);
  const Chapter = CHAPTERS[chapterId];
  const links = [
    { href: `${RUBIK_BASE}/algorithms`, label: lookup },
    { href: `${RUBIK_BASE}/solver`, label: solver.title },
  ];

  return (
    <div>
      <ReadingProgress />
      {/* Chapter pages use the chapter title as their heading; only the index names the book. */}
      {index === 0 && <h1 className="mb-4 text-3xl font-bold sm:text-4xl">{title}</h1>}
      <RubikToc
        chapters={toc}
        currentId={chapterId}
        labels={{ contents, open: contentsOpen }}
        links={links}
      />
      <article className="mx-auto max-w-5xl min-w-0 pt-6 pb-16">
        <Chapter />
        <ChapterPager previous={toc[index - 1]} next={toc[index + 1]} labels={{ previous, next }} />
      </article>
    </div>
  );
}
