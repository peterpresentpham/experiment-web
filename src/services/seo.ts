import type { Metadata } from 'next';
import { APP_NAME } from 'src/configs/constance';
import { LOCALES, TLocale } from 'src/i18n/config';

export const TWITTER_CREATOR = '@PhamHon08928762';

const OG_LOCALES: Record<TLocale, string> = { en: 'en_US', vi: 'vi_VN' };

/**
 * The address of a page in one language. Every page is served at `/en/...` and `/vi/...`; the
 * address without a language picks one from the visitor's browser, so search engines are pointed
 * at the two with a language.
 */
export function localizedPath(locale: TLocale, path: string) {
  return path == '/' ? `/${locale}` : `/${locale}${path}`;
}

/** Every language of a page, as search engines read them (`hreflang`). */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(LOCALES.map((locale) => [locale, localizedPath(locale, path)])),
    'x-default': path,
  };
}

type TPage = {
  locale: TLocale;
  /** The address without a language, such as `/caro`. */
  path: string;
  title: string;
  description?: string;
  /** Shown as it is, without the site's name after it. */
  isFullTitle?: boolean;
};

/**
 * Title, description and the links search engines and social networks read. The preview image
 * comes from the page's own `opengraph-image`, which Next.js adds to these.
 */
export function pageMetadata({ locale, path, title, description, isFullTitle }: TPage): Metadata {
  const url = localizedPath(locale, path);
  const fullTitle = isFullTitle ? title : `${title} | ${APP_NAME}`;
  return {
    title: isFullTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    // A page's openGraph and twitter replace the layout's, so they hold every field.
    openGraph: {
      type: 'website',
      siteName: APP_NAME,
      title: fullTitle,
      description,
      url,
      locale: OG_LOCALES[locale],
      alternateLocale: LOCALES.filter((other) => other != locale).map((other) => OG_LOCALES[other]),
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      creator: TWITTER_CREATOR,
    },
  };
}
