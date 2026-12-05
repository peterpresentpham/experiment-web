'use client';

import { createContext, ReactNode, use, useContext } from 'react';
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, TLocale } from './config';
import type { TLazyMessages } from './lazy';

const LocaleContext = createContext<TLocale>(DEFAULT_LOCALE);

export function LocaleProvider({ locale, children }: { locale: TLocale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  return useContext(LocaleContext);
}

/**
 * Messages of one feature in the current locale, for Client Components. Suspends while the locale
 * is still downloading.
 */
export function useMessages<T>(messages: TLazyMessages<T>): T {
  // `use` must run on every render: skipping it on the retry after a suspension corrupts React's
  // server render.
  return use(messages.load(useLocale()));
}

/**
 * Locale for code outside React (toasts fired from state machines). The root layout writes the
 * active locale into `<html lang>`.
 */
export function getDocumentLocale(): TLocale {
  if (typeof document == 'undefined') return DEFAULT_LOCALE;
  const lang = document.documentElement.lang;
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}

/** Remembers the chosen locale; the proxy serves it from the next request on. */
export function saveLocale(locale: TLocale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}
