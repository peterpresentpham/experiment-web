'use client';

import { Cpu } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect } from 'react';
import { ListEmpty } from 'src/components/box/Empty';
import { Button } from 'src/components/shadcn/button';
import { exampleProcessData } from 'src/configs/example-process';
import {
  ProcessMachineContext,
  useProcessStateMachine,
} from 'src/state-machine/process.state-machine';
import { useProcessStore } from 'src/states/process.state';
import { ProcessMachineEvent } from 'src/types/process.type';
import ExportImportData from './ExportImportData';
import ProcessHeader from './ProcessHeader';
import ProcessQueueView from './ProcessQueueView';
import { useMessages } from 'src/i18n/client';
import { processMessages } from 'src/i18n/messages/process/client';

// visx is only needed in chart mode, so it is left out of the first load.
const TimelineChart = dynamic(() => import('./TimelineChart'), {
  ssr: false,
  loading: () => <div className="size-full animate-pulse rounded-md bg-muted" />,
});

function ProcessViewLayout() {
  const text = useMessages(processMessages);
  const { processes, displayMode, fn } = useProcessStore();
  const { send } = useProcessStateMachine();

  // The queues live in the machine and are gone after a reload, while the store remembers a run.
  // Going on is impossible, so the run starts over.
  useEffect(() => {
    const { status } = useProcessStore.getState();
    if (status == 'running' || status == 'pause') send({ type: ProcessMachineEvent.RESET });
  }, [send]);

  return (
    <div className="flex flex-col gap-2">
      <ProcessHeader />
      {Object.keys(processes).length == 0 ? (
        <ListEmpty
          icon={<Cpu />}
          title={text.empty}
          description={text.emptyHint}
          rootprops={{ className: 'min-h-72' }}
          component={
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <Button onClick={() => fn.setProcesses(exampleProcessData)}>
                {text.importDialog.loadExample}
              </Button>
              <ExportImportData
                isShowExport={false}
                components={{ import: <Button variant="outline">{text.import}</Button> }}
              />
            </div>
          }
        />
      ) : (
        <>
          {displayMode != 'chart' && <ProcessQueueView />}
          {displayMode != 'column' && (
            <div className="overflow-x-auto rounded-xl border bg-card p-2">
              <TimelineChart />
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ProcessView() {
  return (
    <ProcessMachineContext.Provider>
      <ProcessViewLayout />
    </ProcessMachineContext.Provider>
  );
}
