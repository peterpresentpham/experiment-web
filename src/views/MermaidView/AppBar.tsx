'use client';

import { House } from 'lucide-react';
import { ReactNode } from 'react';
import Link from 'src/components/AppLink';
import LanguageToggle from 'src/components/buttons/LanguageToggle';
import ThemeToggle from 'src/components/buttons/ThemeToggle';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

type TProps = {
  /** Tools of the open page, after the name. */
  children?: ReactNode;
  /** Ways to take the diagram elsewhere, at the far end. */
  actions?: ReactNode;
};

/** The one header of the editor. Also shown on its own while the saved pages load. */
export default function AppBar({ children, actions }: TProps) {
  const { title } = useMessages(mermaidMessages);
  const { header: site } = useMessages(commonMessages);

  return (
    <header className="flex min-h-9 shrink-0 flex-wrap items-center gap-1">
      {/* The editor has no site navigation, so this is the way back. */}
      <Link
        href="/"
        aria-label={site.homeLabel}
        title={site.homeLabel}
        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <House size={18} aria-hidden />
      </Link>
      <h1 className="mr-1 flex items-center gap-1.5 pl-1 text-sm font-semibold whitespace-nowrap">
        {/* The tools need the room more on narrower screens. */}
        <span className="sr-only xl:not-sr-only">{title}</span>
      </h1>
      {children}
      <div className="ml-auto flex items-center gap-1">
        <LanguageToggle />
        <ThemeToggle />
        {actions}
      </div>
    </header>
  );
}
