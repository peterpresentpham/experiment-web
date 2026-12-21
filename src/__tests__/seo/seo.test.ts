import { describe, expect, it } from 'vitest';
import { languageAlternates, localizedPath, pageMetadata } from 'src/services/seo';

describe('page metadata', () => {
  it('points each language at its own address', () => {
    expect(localizedPath('vi', '/')).toBe('/vi');
    expect(localizedPath('en', '/caro')).toBe('/en/caro');
    expect(languageAlternates('/caro')).toEqual({
      en: '/en/caro',
      vi: '/vi/caro',
      'x-default': '/caro',
    });
  });

  it('gives search engines and social networks the same title and address', () => {
    const metadata = pageMetadata({
      locale: 'vi',
      path: '/sudoku',
      title: 'Sudoku',
      description: 'Chơi Sudoku',
    });
    expect(metadata.title).toBe('Sudoku');
    expect(metadata.alternates?.canonical).toBe('/vi/sudoku');
    expect(metadata.openGraph).toMatchObject({
      title: 'Sudoku | Experiment Web',
      url: '/vi/sudoku',
      locale: 'vi_VN',
      alternateLocale: ['en_US'],
    });
    expect(metadata.twitter).toMatchObject({ title: 'Sudoku | Experiment Web' });
  });

  it('keeps a full title as it is', () => {
    const metadata = pageMetadata({ locale: 'en', path: '/', title: 'Home', isFullTitle: true });
    expect(metadata.title).toEqual({ absolute: 'Home' });
    expect(metadata.openGraph?.title).toBe('Home');
  });
});
