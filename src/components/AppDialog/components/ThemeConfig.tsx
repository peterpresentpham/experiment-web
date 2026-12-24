'use client';

import { Monitor, Moon, Palette, Sun } from 'lucide-react';
import OptionGroup from 'src/components/input/OptionGroup';
import { useTheme } from 'src/hooks/useTheme';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { THEMES } from 'src/lib/theme';

const THEME_ICONS = { system: Monitor, light: Sun, dark: Moon };

export default function ThemeConfig() {
  const { theme, setTheme } = useTheme();
  const { settings } = useMessages(commonMessages);

  return (
    <div className="mt-2 rounded-lg border p-3">
      <p className="flex items-center gap-2 text-sm font-bold">
        <Palette size={16} /> {settings.theme}
      </p>
      <OptionGroup
        className="mt-2"
        label={settings.theme}
        options={THEMES.map((value) => {
          const Icon = THEME_ICONS[value];
          return {
            value,
            label: (
              <>
                <Icon size={16} /> {settings.themes[value]}
              </>
            ),
          };
        })}
        value={theme}
        onChange={setTheme}
      />
    </div>
  );
}
