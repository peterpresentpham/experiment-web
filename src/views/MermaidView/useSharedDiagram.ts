'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { decodeDiagram, SHARE_PARAM } from 'src/services/mermaid/share';
import { useMermaidStore } from 'src/states/mermaid.state';

/** Opens the diagram of a shared link in a tab of its own, so that nothing saved is replaced. */
export default function useSharedDiagram() {
  const { share } = useMessages(mermaidMessages);

  useEffect(() => {
    let isStale = false;
    async function read() {
      const hash = window.location.hash.slice(1);
      if (!hash.startsWith(SHARE_PARAM)) return;
      const code = await decodeDiagram(hash.slice(SHARE_PARAM.length));
      if (isStale) return;
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, '', `${pathname}${search}`);
      if (code === null) return void toast.error(share.broken);

      const { tabs, fn } = useMermaidStore.getState();
      // Opening the same link again goes back to its tab.
      const existing = tabs.find((tab) => tab.code === code);
      if (existing) return fn.selectTab(existing.id);
      fn.addTabs([{ name: share.tabName, code }]);
      toast.success(share.opened);
    }
    const onHashChange = () => void read();
    void read();
    window.addEventListener('hashchange', onHashChange);
    return () => {
      isStale = true;
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [share]);
}
