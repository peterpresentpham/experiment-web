'use client';

import { Redo2, SquareDashed, Undo2 } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { Separator } from 'src/components/shadcn/separator';
import { TabsList, TabsTrigger } from 'src/components/shadcn/tabs';
import { useMessages } from 'src/i18n/client';
import { mermaidMessages } from 'src/i18n/messages/mermaid/client';
import { groupsOf } from 'src/services/mermaid/flowchart.groups';
import { serializeFlowchart } from 'src/services/mermaid/flowchart.serialize';
import { useMermaidStore } from 'src/states/mermaid.state';
import { TFlowchart, TFlowDirection } from 'src/types/mermaid.type';
import AppBar from './AppBar';
import BarSelect from './BarSelect';
import ShareActions from './ShareActions';
import ShortcutsDialog from './ShortcutsDialog';
import TemplateSelect from './TemplateSelect';

const DIRECTIONS: TFlowDirection[] = ['TB', 'LR', 'BT', 'RL'];

type TProps = {
  code: string;
  name: string;
  /** Null for diagrams other than flowcharts, which have no direction or groups to set. */
  chart: TFlowchart | null;
};

/** All tools of the open page in one row. Its tabs switch the side panel, inside the same `Tabs`. */
export default function MermaidHeader({ code, name, chart }: TProps) {
  const text = useMessages(mermaidMessages);
  const { setCode, setGroupAreas, undo, redo } = useMermaidStore((state) => state.fn);
  const history = useMermaidStore((state) => state.history[state.activeId]);
  const groupAreas = useMermaidStore((state) => state.groupAreas);

  return (
    <AppBar actions={<ShareActions code={code} name={name} />}>
      <TabsList aria-label={text.sidePanel.label} className="h-8 p-0.5">
        {/* Phones show one panel at a time, the diagram being one of them. */}
        <TabsTrigger value="diagram" className="h-7 px-2.5 py-0 lg:hidden">
          {text.sidePanel.diagram}
        </TabsTrigger>
        <TabsTrigger value="code" className="h-7 px-2.5 py-0">
          {text.sidePanel.code}
        </TabsTrigger>
        <TabsTrigger value="docs" className="h-7 px-2.5 py-0">
          {text.sidePanel.docs}
        </TabsTrigger>
      </TabsList>
      <Separator orientation="vertical" className="mx-1 hidden h-5! sm:block" />
      <Button
        size="sm"
        variant="ghost"
        aria-label={text.actions.undo}
        title={text.actions.undo}
        disabled={!history?.past.length}
        onClick={undo}
      >
        <Undo2 />
      </Button>
      <Button
        size="sm"
        variant="ghost"
        aria-label={text.actions.redo}
        title={text.actions.redo}
        disabled={!history?.future.length}
        onClick={redo}
      >
        <Redo2 />
      </Button>
      <TemplateSelect />
      {chart && (
        <BarSelect
          label={text.diagram.direction}
          value={chart.direction}
          options={DIRECTIONS.map((item) => [item, text.diagram.directions[item]] as const)}
          onChange={(direction) =>
            setCode(serializeFlowchart({ ...chart, direction: direction as TFlowDirection }))
          }
        />
      )}
      {chart && groupsOf(chart).length > 0 && (
        <Button
          size="sm"
          variant={groupAreas ? 'secondary' : 'ghost'}
          aria-pressed={groupAreas}
          aria-label={text.diagram.groupAreas.label}
          title={text.diagram.groupAreas.hint}
          onClick={() => setGroupAreas(!groupAreas)}
        >
          <SquareDashed />
          <span className="hidden xl:inline">{text.diagram.groupAreas.label}</span>
        </Button>
      )}
      <ShortcutsDialog />
    </AppBar>
  );
}
