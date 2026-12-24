'use client';

import { Languages } from 'lucide-react';
import OptionGroup from 'src/components/input/OptionGroup';
import useSwitchLocale from 'src/hooks/useSwitchLocale';
import { useMessages } from 'src/i18n/client';
import { LOCALES } from 'src/i18n/config';
import { commonMessages } from 'src/i18n/messages/common/client';

export default function LanguageConfig() {
  const { locale, isSwitching, switchTo } = useSwitchLocale();
  const { settings, languageNames } = useMessages(commonMessages);

  return (
    <div className="mt-2 rounded-lg border p-3">
      <p className="flex items-center gap-2 text-sm font-bold">
        <Languages size={16} /> {settings.language}
      </p>
      <OptionGroup
        className="mt-2"
        label={settings.language}
        options={LOCALES.map((value) => ({ value, label: languageNames[value], lang: value }))}
        value={locale}
        onChange={switchTo}
        disabled={isSwitching}
      />
    </div>
  );
}
