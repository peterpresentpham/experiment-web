import { RUBIK_BOOK } from 'src/configs/rubikBook.config';
import { commonMessages } from 'src/i18n/messages/common';
import { rubikBookMessages } from 'src/i18n/messages/rubikBook';
import { imageLocale, OG_SIZE, pageImage, TImageProps } from 'src/services/og-image';
import { chapterSlug } from 'src/services/rubik/book.utils';

export const size = OG_SIZE;
export const contentType = 'image/png';

/** The preview shown when the page is shared. */
export default async function Image({ params }: TImageProps<{ chapter: string }>) {
  const locale = await imageLocale(params);
  const { nav } = commonMessages[locale];
  const { chapter } = await params;
  const id = RUBIK_BOOK.find((entry) => chapterSlug(entry) === chapter)?.id ?? '';
  const book = rubikBookMessages[locale];
  return pageImage({
    title: book.chapters[id] ?? book.title,
    description: book.chapterDescriptions[id],
    tag: nav.blog.tag,
  });
}
