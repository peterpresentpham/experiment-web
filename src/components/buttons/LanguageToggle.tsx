'use client';

import useSwitchLocale from 'src/hooks/useSwitchLocale';
import { useMessages } from 'src/i18n/client';
import { LOCALES } from 'src/i18n/config';
import { commonMessages } from 'src/i18n/messages/common/client';
import IconButton from './IconButton';

/** Shows the current language; a click goes to the next one. */
export default function LanguageToggle() {
  const { locale, isSwitching, switchTo } = useSwitchLocale();
  const { settings, languageNames } = useMessages(commonMessages);
  const next = LOCALES[(LOCALES.indexOf(locale) + 1) % LOCALES.length];
  const label = `${settings.language}: ${languageNames[next]}`;

  return (
    <IconButton
      aria-label={label}
      title={label}
      disabled={isSwitching}
      className="size-[30px] text-xs font-semibold uppercase"
      onClick={() => switchTo(next)}
    >
      {locale}
    </IconButton>
  );
}
