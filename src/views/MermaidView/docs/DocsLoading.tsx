'use client';

import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';

export default function DocsLoading() {
  const { docs } = useMessages(mermaidMessages);
  return (
    <p role="status" className="p-3 text-sm text-muted-foreground">
      {docs.loading}
    </p>
  );
}
