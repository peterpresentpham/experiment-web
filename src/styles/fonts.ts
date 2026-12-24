import localFont from 'next/font/local';

// Inter as Google Fonts serves it, kept here to leave out its `latin-ext` file: that one also claims
// ă, đ, ơ and ư, so with `next/font/google` every Vietnamese page downloaded its 83 KB on top.
// The ranges are Google's. `Inter Fallback`, in globals.css, stands in until the files arrive.

export const interLatin = localFont({
  src: '../assets/fonts/inter/Inter-latin.woff2',
  variable: '--font-inter-latin',
  weight: '100 900',
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
    },
  ],
});

export const interVietnamese = localFont({
  src: '../assets/fonts/inter/Inter-vietnamese.woff2',
  variable: '--font-inter-vietnamese',
  weight: '100 900',
  adjustFontFallback: false,
  declarations: [
    {
      prop: 'unicode-range',
      value:
        'U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB',
    },
  ],
});
