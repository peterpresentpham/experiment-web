import { Be_Vietnam_Pro } from 'next/font/google';

/**
 * The font of the caro chat. In a file of its own: wherever a font is declared, every page that
 * imports that file downloads it, and the shared constants are imported by every page.
 */
export const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['vietnamese'],
  weight: ['400', '700'],
  variable: '--font-be-vietnam-pro',
});
