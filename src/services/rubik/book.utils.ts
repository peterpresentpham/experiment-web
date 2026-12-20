import { RUBIK_BASE } from 'src/configs/blog.config';
import type { TBookChapter, TRubikLevel } from 'src/configs/rubikBook.config';

export type TTocSection = { id: string; title: string; level?: TRubikLevel };
export type TTocChapter = {
  id: string;
  title: string;
  /** Page of the chapter. */
  href: string;
  sections: Array<TTocSection>;
};

type TTitles = {
  chapters: Record<string, string>;
  sections: Record<string, string>;
  /** Titles of the layer-by-layer steps, in order; they back the `lbl-step-N` sections. */
  steps: Array<string>;
};

const STEP_ID = /^lbl-step-(\d+)$/;

/** Title of a section, or `undefined` when the id has no title (a bug the tests catch). */
export function sectionTitle(id: string, titles: TTitles): string | undefined {
  const step = STEP_ID.exec(id);
  return step ? titles.steps[Number(step[1]) - 1] : titles.sections[id];
}

/** URL segment of a chapter page; empty for the chapter shown on the guide's index. */
export function chapterSlug(chapter: TBookChapter): string {
  return chapter.slug ?? chapter.id;
}

function chapterHref(chapter: TBookChapter): string {
  const slug = chapterSlug(chapter);
  return slug ? `${RUBIK_BASE}/${slug}` : RUBIK_BASE;
}

/** The book with every title filled in, ready for the contents list and the headings. */
export function buildToc(book: Array<TBookChapter>, titles: TTitles): Array<TTocChapter> {
  return book.map((chapter) => ({
    id: chapter.id,
    title: titles.chapters[chapter.id] ?? chapter.id,
    href: chapterHref(chapter),
    sections: chapter.sections.map((section) => ({
      id: section.id,
      title: sectionTitle(section.id, titles) ?? section.id,
      level: section.level,
    })),
  }));
}

/** Every anchor of the book, chapters and sections, in reading order. */
export function bookIds(book: Array<TBookChapter>): Array<string> {
  return book.flatMap((chapter) => [chapter.id, ...chapter.sections.map((s) => s.id)]);
}

/** Turns the ids of a reading path into links; ids the book does not know are dropped. */
export function pathLinks(ids: Array<string>, toc: Array<TTocChapter>) {
  const links = new Map<string, { title: string; href: string }>();
  for (const chapter of toc) {
    links.set(chapter.id, { title: chapter.title, href: chapter.href });
    for (const section of chapter.sections) {
      links.set(section.id, { title: section.title, href: `${chapter.href}#${section.id}` });
    }
  }
  return ids.flatMap((id) => (links.has(id) ? [{ id, ...links.get(id)! }] : []));
}
