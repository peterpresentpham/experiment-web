import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { APP_NAME, SITE_URL } from 'src/configs/constance';
import { DEFAULT_LOCALE, isLocale, TLocale } from 'src/i18n/config';

/** What a preview image of a page under `[lang]` is given. */
export type TImageProps<T = object> = { params: Promise<T & { lang: string }> };

/**
 * The language of a preview image. Read from its address: image routes cannot ask for the
 * language the way pages do.
 */
export async function imageLocale(params: Promise<{ lang: string }>): Promise<TLocale> {
  const { lang } = await params;
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}

/** The size social networks show a link preview at. */
export const OG_SIZE = { width: 1200, height: 630 };

// The default font of `next/og` has no Vietnamese accents.
const FONTS = join(process.cwd(), 'src/assets/fonts/be-vietnam-pro');
const fonts = Promise.all([
  readFile(join(FONTS, 'BeVietnamPro-Regular.ttf')),
  readFile(join(FONTS, 'BeVietnamPro-Bold.ttf')),
]);

const PRIMARY = '#d9531e';
const INK = '#25201c';
const MUTED = '#6b625a';

type TPageImage = {
  title: string;
  description?: string;
  /** The kind of page, such as "Game" or "Writing". */
  tag?: string;
};

/** The picture shown when a page is shared: its title and description on the site's colours. */
export async function pageImage({ title, description, tag }: TPageImage) {
  const [regular, bold] = await fonts;
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 88px',
        background: '#fbfaf8',
        color: INK,
        fontFamily: 'Be Vietnam Pro',
        borderTop: `16px solid ${PRIMARY}`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 34 }}>
        <div style={{ width: 28, height: 28, borderRadius: 14, background: PRIMARY }} />
        <div style={{ fontWeight: 700 }}>{APP_NAME}</div>
        {tag && (
          <div
            style={{
              marginLeft: 12,
              padding: '6px 20px',
              borderRadius: 999,
              background: '#f6e3da',
              color: PRIMARY,
              fontSize: 26,
            }}
          >
            {tag}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div
          style={{
            fontSize: title.length > 34 ? 64 : 80,
            fontWeight: 700,
            lineHeight: 1.12,
            letterSpacing: -1,
          }}
        >
          {title}
        </div>
        {description && (
          <div
            style={{
              fontSize: 32,
              lineHeight: 1.4,
              color: MUTED,
              display: 'block',
              lineClamp: 3,
            }}
          >
            {description}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', fontSize: 26, color: MUTED }}>
        {SITE_URL.replace(/^https?:\/\//, '')}
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Be Vietnam Pro', data: regular, weight: 400, style: 'normal' },
        { name: 'Be Vietnam Pro', data: bold, weight: 700, style: 'normal' },
      ],
    }
  );
}
