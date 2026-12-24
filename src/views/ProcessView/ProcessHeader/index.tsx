'use client';

import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { useState } from 'react';
import ToolbarButton from 'src/components/games/ToolbarButton';
import OptionGroup from 'src/components/input/OptionGroup';
import MetricDialog from 'src/components/process-ui/dialogs/MetricDialog';
import UpdateProcessDialog from 'src/components/process-ui/dialogs/UpdateProcessDialog';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { processMessages } from 'src/i18n/messages/process/client';
import { sleep } from 'src/services';
import { useProcessStateMachine } from 'src/state-machine/process.state-machine';
import { useProcessStore } from 'src/states/process.state';
import { ProcessMachineEvent, TProcessDisplayMode } from 'src/types/process.type';
import SettingSpot from './SettingSpot';
import SpeedSelect from './SpeedSelect';
import TimeSliceCounter from './TimeSliceCounter';

const VIEWS: Array<TProcessDisplayMode> = ['column', 'chart', 'both'];

export default function ProcessHeader() {
  const [updateProcessOpen, setUpdateProcessOpen] = useState(false);
  const { processes, status, displayMode, fn } = useProcessStore();
  const { send } = useProcessStateMachine();
  const text = useMessages(processMessages);
  const isEmpty = Object.keys(processes).length == 0;
  const isWaiting = status == 'initial' || status == 'ready';

  const main = {
    initial: { icon: Play, label: text.run },
    ready: { icon: Play, label: text.run },
    running: { icon: Pause, label: text.pause },
    pause: { icon: Play, label: text.resume },
    ended: { icon: RotateCcw, label: text.rerun },
  }[status];
  const Icon = main.icon;

  async function onMain() {
    if (isWaiting) send({ type: ProcessMachineEvent.INITIALIZE, processes });
    else if (status == 'running') send({ type: ProcessMachineEvent.PAUSE });
    else if (status == 'pause') send({ type: ProcessMachineEvent.RESUME });
    else {
      send({ type: ProcessMachineEvent.RESET });
      await sleep(1400);
      send({
        type: ProcessMachineEvent.INITIALIZE,
        processes: useProcessStore.getState().processes,
      });
    }
  }

  function onStep() {
    if (isWaiting) {
      // Stops before the first time slice; each further press runs one.
      send({ type: ProcessMachineEvent.INITIALIZE, processes });
      send({ type: ProcessMachineEvent.PAUSE });
    } else send({ type: ProcessMachineEvent.STEP });
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-2 sm:p-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="pl-1 text-base font-semibold tracking-tight sm:text-lg">{text.title}</h1>
        <SettingSpot />
        <TimeSliceCounter className="ml-auto" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" disabled={isEmpty} onClick={() => void onMain()}>
          <Icon aria-hidden />
          {main.label}
        </Button>
        <ToolbarButton
          icon={StepForward}
          label={text.step}
          disabled={isEmpty || status == 'running' || status == 'ended'}
          onClick={onStep}
        />
        <SpeedSelect />
        <UpdateProcessDialog open={updateProcessOpen} onOpenChange={setUpdateProcessOpen} />
        <MetricDialog />
        <OptionGroup
          className="sm:ml-auto"
          label={text.view}
          options={VIEWS.map((value) => ({ value, label: text.views[value] }))}
          value={displayMode}
          onChange={(value) => fn.setMetadata({ displayMode: value })}
        />
      </div>
    </div>
  );
}
