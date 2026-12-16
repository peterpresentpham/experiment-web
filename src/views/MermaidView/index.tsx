'use client';

import { CSSProperties, useEffect, useMemo, useSyncExternalStore } from 'react';
import useMermaidSvg from 'src/hooks/useMermaidSvg';
import { useTheme } from 'src/hooks/useTheme';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { errorLine } from 'src/services/mermaid/error-line';
import { withGroups } from 'src/services/mermaid/flowchart.groups';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { parseSequence } from 'src/services/mermaid/sequence.parse';
import { selectActiveTab, useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';
import CodePanel from './CodePanel';
import DiagramPanel from './DiagramPanel';
import MermaidToolbar from './MermaidToolbar';
import PanelResizer from './PanelResizer';
import SequencePanel from './sequence/SequencePanel';
import TabBar from './TabBar';
import useSharedDiagram from './useSharedDiagram';
import useUndoShortcuts from './useUndoShortcuts';

const noopSubscribe = () => () => {};

type TWorkspaceProps = {
  tab: TMermaidTab;
  name: string;
};

/** The two panels of one page. Keyed by tab, so selection, zoom and drawing start afresh. */
function Workspace({ tab, name }: TWorkspaceProps) {
  const text = useMessages(mermaidMessages);
  const codeWidth = useMermaidStore((state) => state.codeWidth);
  const groupAreas = useMermaidStore((state) => state.groupAreas);
  const { setCodeWidth, setCode } = useMermaidStore((state) => state.fn);
  // A page nobody has touched yet is a blank flowchart.
  const code = tab.code ?? text.templates.code.blank;
  const isDark = useTheme().resolvedTheme === 'dark';
  const { svg, code: drawnCode, error } = useMermaidSvg(code, isDark, groupAreas);
  const parsed = useMemo(() => parseFlowchart(code), [code]);
  const sequence = useMemo(() => parseSequence(code), [code]);

  // Regions of older versions become groups as soon as their page is open. It can be undone.
  useEffect(() => {
    const migrated = withGroups(code, text.panel.member);
    if (migrated !== code) setCode(migrated);
  }, [code, setCode, text.panel.member]);
  const isCurrent = drawnCode === code;
  const status = error ? 'invalid' : isCurrent ? 'valid' : 'checking';

  return (
    <div
      // `clamp` keeps a saved width usable after the window has been made narrower.
      style={{ '--code-width': codeWidth ? `${codeWidth}px` : '26%' } as CSSProperties}
      className="grid min-h-0 flex-1 gap-1.5 lg:grid-cols-[clamp(220px,var(--code-width),70%)_auto_minmax(0,1fr)] lg:gap-0"
    >
      <CodePanel code={code} status={status} errorLine={error ? errorLine(code, error) : null} />
      <PanelResizer label={text.editor.resize} width={codeWidth} onResize={setCodeWidth} />
      {sequence.ok || sequence.reason !== 'notSequence' ? (
        <SequencePanel
          parsed={sequence}
          svg={svg}
          isCurrent={isCurrent}
          error={error}
          actions={<MermaidToolbar code={code} name={name} />}
        />
      ) : (
        <DiagramPanel
          code={code}
          parsed={parsed}
          svg={svg}
          isCurrent={isCurrent}
          error={error}
          actions={<MermaidToolbar code={code} name={name} />}
        />
      )}
    </div>
  );
}

function MermaidEditor() {
  const text = useMessages(mermaidMessages);
  const tab = useMermaidStore(selectActiveTab);
  useSharedDiagram();
  useUndoShortcuts();

  return (
    <div className="scroll-slim flex flex-col gap-1.5 p-1.5 lg:h-[calc(100dvh-var(--header-height))]">
      <h1 className="sr-only">{text.title}</h1>
      <Workspace key={tab.id} tab={tab} name={tab.name ?? text.pages.name(1)} />
      <TabBar />
    </div>
  );
}

export default function MermaidView() {
  // The saved diagram lives in localStorage, so the editor waits for the client.
  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  return isMounted ? <MermaidEditor /> : <div className="h-96 animate-pulse bg-muted" />;
}
