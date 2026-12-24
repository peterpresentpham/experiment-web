'use client';

import { CSSProperties, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import useMediaQuery from 'src/hooks/useMediaQuery';
import useMermaidSvg from 'src/hooks/useMermaidSvg';
import { useTheme } from 'src/hooks/useTheme';
import { Tabs } from 'src/components/shadcn/tabs';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { cn } from 'src/lib/utils';
import { errorLine } from 'src/services/mermaid/error-line';
import { withGroups } from 'src/services/mermaid/flowchart.groups';
import { parseFlowchart } from 'src/services/mermaid/flowchart.parse';
import { parseSequence } from 'src/services/mermaid/sequence.parse';
import { selectActiveTab, TSidePanel, useMermaidStore } from 'src/states/mermaid.state';
import { TMermaidTab } from 'src/types/mermaid.type';
import AppBar from './AppBar';
import DiagramPanel from './DiagramPanel';
import MermaidHeader from './MermaidHeader';
import PanelResizer from './PanelResizer';
import SidePanel from './SidePanel';
import SequencePanel from './sequence/SequencePanel';
import TabBar from './TabBar';
import useSharedDiagram from './useSharedDiagram';
import useUndoShortcuts from './useUndoShortcuts';

const noopSubscribe = () => () => {};

type TWorkspaceProps = {
  tab: TMermaidTab;
  name: string;
};

/** The header and the two panels of one page. Keyed by tab, so selection, zoom, drawing and docs start afresh. */
function Workspace({ tab, name }: TWorkspaceProps) {
  const text = useMessages(mermaidMessages);
  const codeWidth = useMermaidStore((state) => state.codeWidth);
  const groupAreas = useMermaidStore((state) => state.groupAreas);
  const sidePanel = useMermaidStore((state) => state.sidePanel);
  const { setCodeWidth, setCode, setSidePanel } = useMermaidStore((state) => state.fn);
  const isWide = useMediaQuery('(min-width: 1024px)');
  // Narrow screens show one panel at a time. Asking for a place in the docs brings them up.
  const docsTarget = useMermaidStore((state) => state.docsTarget);
  const [isDiagramShown, setIsDiagramShown] = useState(true);
  if (docsTarget && isDiagramShown) setIsDiagramShown(false);
  const isSideOnly = !isWide && !isDiagramShown;
  const isDiagramOnly = !isWide && isDiagramShown;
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
    // The tabs are in the header and what they show is in the side panel.
    <Tabs
      value={isDiagramOnly ? 'diagram' : sidePanel}
      onValueChange={(value) => {
        setIsDiagramShown(value === 'diagram');
        if (value !== 'diagram') setSidePanel(value as TSidePanel);
      }}
      className="min-h-0 flex-1 gap-1.5"
    >
      <MermaidHeader code={code} name={name} chart={parsed.ok ? parsed.chart : null} />
      <div
        // `clamp` keeps a saved width usable after the window has been made narrower.
        style={{ '--code-width': codeWidth ? `${codeWidth}px` : '26%' } as CSSProperties}
        className="grid min-h-0 flex-1 gap-1.5 lg:grid-cols-[clamp(220px,var(--code-width),70%)_auto_minmax(0,1fr)] lg:gap-0"
      >
        <SidePanel
          className={cn(isDiagramOnly && 'hidden')}
          tab={tab}
          code={code}
          status={status}
          errorLine={error ? errorLine(code, error) : null}
        />
        <PanelResizer label={text.editor.resize} width={codeWidth} onResize={setCodeWidth} />
        <div className={cn('grid min-h-0 min-w-0', isSideOnly && 'hidden')}>
          {sequence.ok || sequence.reason !== 'notSequence' ? (
            <SequencePanel parsed={sequence} svg={svg} isCurrent={isCurrent} error={error} />
          ) : (
            <DiagramPanel
              code={code}
              parsed={parsed}
              svg={svg}
              isCurrent={isCurrent}
              error={error}
            />
          )}
        </div>
      </div>
    </Tabs>
  );
}

function MermaidEditor() {
  const text = useMessages(mermaidMessages);
  const tab = useMermaidStore(selectActiveTab);
  const revision = useMermaidStore((state) => state.revision);
  useSharedDiagram();
  useUndoShortcuts();

  return (
    <div className="scroll-slim flex flex-col gap-1.5 p-1.5 lg:h-dvh">
      <Workspace key={`${revision}-${tab.id}`} tab={tab} name={tab.name ?? text.pages.name(1)} />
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
  if (isMounted) return <MermaidEditor />;
  return (
    <div className="flex flex-1 flex-col gap-1.5 p-1.5">
      <AppBar />
      <div className="flex-1 animate-pulse rounded-md bg-muted" />
    </div>
  );
}
