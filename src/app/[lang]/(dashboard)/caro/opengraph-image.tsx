import { caroMessages } from 'src/i18n/messages/caro';
import { commonMessages } from 'src/i18n/messages/common';
import { imageLocale, OG_SIZE, pageImage, TImageProps } from 'src/services/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';

/** The preview shown when the page is shared. */
export default async function Image({ params }: TImageProps) {
  const locale = await imageLocale(params);
  const { nav } = commonMessages[locale];
  return pageImage({ ...caroMessages[locale].meta, tag: nav.caro.tag });
}
