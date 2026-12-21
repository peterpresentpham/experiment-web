import { MetadataRoute } from 'next';
import { SITE_URL } from 'src/configs/constance';
import {
  BLOG_TOPICS,
  FORMAT_NUMBER_BASE,
  FORMAT_NUMBER_PAGES,
  RUBIK_BASE,
} from 'src/configs/blog.config';
import { NAV_ITEMS } from 'src/configs/navigation';
import { RUBIK_BOOK } from 'src/configs/rubikBook.config';
import { chapterSlug } from 'src/services/rubik/book.utils';
import { languageAlternates, localizedPath } from 'src/services/seo';
import { LOCALES } from 'src/i18n/config';

export default function sitemap(): MetadataRoute.Sitemap {
  const hrefs = [
    ...NAV_ITEMS.map((item) => item.href),
    ...BLOG_TOPICS.map((topic) => topic.href).filter(
      (href) => !href.startsWith(FORMAT_NUMBER_BASE)
    ),
    // The guide's index is already listed among the blog topics.
    ...RUBIK_BOOK.map(chapterSlug)
      .filter(Boolean)
      .map((slug) => `${RUBIK_BASE}/${slug}`),
    `${RUBIK_BASE}/algorithms`,
    `${RUBIK_BASE}/solver`,
    ...FORMAT_NUMBER_PAGES.map((page) => `${FORMAT_NUMBER_BASE}/${page.slug}`),
  ];
  // Each page in every language, each naming the others, as search engines expect.
  return ['/', ...hrefs].flatMap((path) => {
    const languages = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([language, href]) => [
        language,
        SITE_URL + href,
      ])
    );
    return LOCALES.map((locale) => ({
      url: SITE_URL + localizedPath(locale, path),
      alternates: { languages },
    }));
  });
}
