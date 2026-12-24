import { DialogProps } from '@radix-ui/react-dialog';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Button } from 'src/components/shadcn/button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from 'src/components/shadcn/dialog';
import { useProcessStore } from 'src/states/process.state';
import {
  TProcessDataObject,
  ProcessStatusType,
  TProcessTime,
  TProcess,
} from 'src/types/process.type';
import UpdateFooter from './UpdateFooter';
import { useMessages } from 'src/i18n/client';
import { processMessages } from 'src/i18n/messages/process/client';

// The form and its validation libraries load the first time the dialog opens.
const MainProcessList = dynamic(() => import('./MainProcessList'), {
  ssr: false,
  loading: () => <div className="h-40 animate-pulse rounded-md bg-muted" />,
});

export default function UpdateProcessDialog(props: DialogProps) {
  const { data: text } = useMessages(processMessages);
  const {
    status,
    processes,
    fn: { setProcesses, setMetadata },
  } = useProcessStore();
  const [data, setData] = useState<TProcessDataObject>({});

  // The draft starts from the store's processes whenever the dialog opens or they change while it
  // is open. Adjusted during render, as React recommends over an effect.
  const shown = props.open ? processes : null;
  const [synced, setSynced] = useState<TProcessDataObject | null>(null);
  if (synced != shown) {
    setSynced(shown);
    if (shown) setData(shown);
  }

  function onCreateProcess() {
    setData((state) => {
      const pid = crypto.randomUUID();
      const newProcess: TProcess = {
        pid,
        arrivalTime: 0,
        executionTime: 10,
        runtime: 10,
        currentBlockTaskIndex: 0,
        state: ProcessStatusType.NEW,
        readyPriority: -1,
        waitingPriority: -1,
        beginAt: -1,
        endAt: -1,
      };
      return { [pid]: newProcess, ...state };
    });
  }

  function onSave() {
    const cleanData: TProcessDataObject = {};
    Object.values(data)
      .sort((a, b) => a.arrivalTime - b.arrivalTime)
      .forEach((process, index) => {
        const cleanBlockTasks: Array<TProcessTime> = [];
        (process.blockTasks || []).forEach((task) => {
          const isIntersects = cleanBlockTasks.some((t) => {
            const start1 = task.arrivalTime;
            const end1 = task.arrivalTime + task.executionTime;
            const start2 = t.arrivalTime;
            const end2 = t.arrivalTime + t.executionTime;
            return start1 < end2 && start2 < end1;
          });
          if (!isIntersects) cleanBlockTasks.push(task);
        });

        let executionTime = process.executionTime;
        const maxBlockTaskEnd = cleanBlockTasks.reduce((max, task) => {
          return Math.max(max, task.arrivalTime + task.executionTime);
        }, 0);

        if (maxBlockTaskEnd > executionTime) executionTime = maxBlockTaskEnd;
        cleanData[process.pid] = {
          ...process,
          blockTasks: cleanBlockTasks.sort((item1, item2) => {
            return item1.arrivalTime - item2.arrivalTime;
          }),
          executionTime,
          runtime: 0,
          index: index + 1,
        };
      });

    setProcesses(cleanData);
    if (Object.keys(cleanData).length > 0) setMetadata({ status: 'ready' });
    else setMetadata({ status: 'initial' });
    if (props.onOpenChange) props.onOpenChange(false);
  }

  return (
    <Dialog {...props}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          disabled={status != 'initial' && status != 'ready'}
          className="cursor-pointer"
        >
          {text.trigger}
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="sm:max-w-2xl">
        <DialogHeader>{text.title}</DialogHeader>
        <div className="flex items-center justify-between">
          <p className="text-lg font-semibold">{text.processes}</p>
          <Button variant="outline" size="sm" onClick={onCreateProcess} type="button">
            {text.addProcess}
          </Button>
        </div>
        <MainProcessList data={data} setData={setData} />
        <UpdateFooter onSave={onSave} onOpenChange={props.onOpenChange} />
      </DialogContent>
    </Dialog>
  );
}
