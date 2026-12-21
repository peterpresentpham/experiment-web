import { commonMessages } from 'src/i18n/messages/common';
import { rubikSolverMessages } from 'src/i18n/messages/rubikSolver';
import { imageLocale, OG_SIZE, pageImage, TImageProps } from 'src/services/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';

/** The preview shown when the page is shared. */
export default async function Image({ params }: TImageProps) {
  const locale = await imageLocale(params);
  const { nav } = commonMessages[locale];
  const solver = rubikSolverMessages[locale];
  return pageImage({ title: solver.metaTitle, description: solver.description, tag: nav.blog.tag });
}
