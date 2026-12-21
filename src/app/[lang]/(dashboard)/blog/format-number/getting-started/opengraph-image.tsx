import { blogMessages } from 'src/i18n/messages/blog';
import { commonMessages } from 'src/i18n/messages/common';
import { imageLocale, OG_SIZE, pageImage, TImageProps } from 'src/services/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';

/** The preview shown when the page is shared. */
export default async function Image({ params }: TImageProps) {
  const locale = await imageLocale(params);
  const { nav } = commonMessages[locale];
  const blog = blogMessages[locale];
  const tag = nav.blog.tag;
  return pageImage({
    title: `${blog.formatNumber.pages['getting-started']} | ${blog.formatNumber.title}`,
    description: blog.formatNumber.descriptions['getting-started'],
    tag,
  });
}
