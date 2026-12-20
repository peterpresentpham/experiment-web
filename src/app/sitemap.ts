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
  return [{ url: SITE_URL }, ...hrefs.map((href) => ({ url: `${SITE_URL}${href}` }))];
}
