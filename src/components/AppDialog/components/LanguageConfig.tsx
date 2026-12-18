'use client';

import { Languages } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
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
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {LOCALES.map((option) => (
          <Button
            key={option}
            size="sm"
            lang={option}
            variant={option == locale ? 'default' : 'outline'}
            aria-pressed={option == locale}
            disabled={isSwitching}
            onClick={() => switchTo(option)}
          >
            {languageNames[option]}
          </Button>
        ))}
      </div>
    </div>
  );
}
