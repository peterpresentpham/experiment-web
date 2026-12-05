import { getDocumentLocale } from './client';
import { LOCALES, TLocale } from './config';

/** Messages of one feature that are downloaded per locale. */
export type TLazyMessages<T> = {
  /** Always the same promise for a locale, as React's `use` requires. */
  load: (locale: TLocale) => Promise<T>;
};

export function lazyMessages<T>(loaders: Record<TLocale, () => Promise<T>>): TLazyMessages<T> {
  const pending: Partial<Record<TLocale, Promise<T>>> = {};

  function request(locale: TLocale) {
    const promise = loaders[locale]();
    // Marks an arrived promise the way React does, so `use` reads it without suspending. A failure
    // is reported by whoever reads the messages.
    promise.then(
      (value) => Object.assign(promise, { status: 'fulfilled', value }),
      () => {}
    );
    return promise;
  }

  const load = (locale: TLocale) => (pending[locale] ??= request(locale));

  // Requested as soon as the module runs, so that the features of a page download in parallel and
  // are usually there before React renders. The server serves every locale.
  const eager = typeof window == 'undefined' ? LOCALES : [getDocumentLocale()];
  eager.forEach((locale) => void load(locale));

  return { load };
}
