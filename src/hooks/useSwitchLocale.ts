import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { saveLocale, useLocale } from 'src/i18n/client';
import { TLocale } from 'src/i18n/config';

/** The current language, and changing it on the page that is open. */
export default function useSwitchLocale() {
  const locale = useLocale();
  const router = useRouter();
  const [isSwitching, startTransition] = useTransition();

  function switchTo(next: TLocale) {
    if (next == locale) return;
    saveLocale(next);
    // The proxy rewrites the same URL to the other locale once the cookie is set, so a refresh is
    // enough: the router keeps the page (only the [lang] value changes, not the root layout).
    startTransition(() => router.refresh());
  }

  return { locale, isSwitching, switchTo };
}
