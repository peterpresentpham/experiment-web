import { Cpu, RotateCcw } from 'lucide-react';
import IconButton from 'src/components/buttons/IconButton';
import { useProcessStateMachine } from 'src/state-machine/process.state-machine';
import { useProcessStore } from 'src/states/process.state';
import { ProcessMachineEvent, TProcess } from 'src/types/process.type';
import ExportImportData from '../../ExportImportData';
import RunningProcessView from './RunningProcessView';
import { useMessages } from 'src/i18n/client';
import { processMessages } from 'src/i18n/messages/process/client';

interface TProps {
  runningProcess: TProcess | undefined;
}

export default function RunningScreen({ runningProcess }: TProps) {
  const text = useMessages(processMessages);
  const { mode } = useProcessStore();
  const { send } = useProcessStateMachine();

  function onReset() {
    send({ type: ProcessMachineEvent.RESET });
  }

  return (
    <div className="flex h-68 w-full shrink-0 gap-1 overflow-hidden">
      <div className="relative flex flex-1 flex-col overflow-hidden rounded-lg border bg-card">
        <div className="flex items-center justify-between border-b border-border bg-muted/50 px-3 py-2">
          <div className="flex h-4 items-center gap-2">
            <Cpu size={16} className="text-primary" />
            <h2 className="text-xs font-bold tracking-tight uppercase">
              {text.core.title(text.schedulers[mode])}
            </h2>
          </div>
          {runningProcess && (
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/60"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-success"></span>
              </span>
              <span className="text-xs font-medium text-success uppercase">{text.core.active}</span>
            </div>
          )}
        </div>
        <RunningProcessView runningProcess={runningProcess} />
        <div className="absolute right-2 bottom-2 flex items-center gap-1">
          <ExportImportData />
          <IconButton aria-label={text.reset} title={text.reset} onClick={onReset}>
            <RotateCcw size={18} />
          </IconButton>
        </div>
      </div>
    </div>
  );
}
