import { Trash } from 'lucide-react';
import { Button } from 'src/components/shadcn/button';
import { useProcessStateMachine } from 'src/state-machine/process.state-machine';
import { useProcessStore } from 'src/states/process.state';
import { ProcessMachineEvent } from 'src/types/process.type';
import { useMessages } from 'src/i18n/client';
import { processMessages } from 'src/i18n/messages/process/client';
import { commonMessages } from 'src/i18n/messages/common/client';

interface TProps {
  onSave(): void;
  onOpenChange?: (open: boolean) => void;
}

export default function UpdateFooter({ onSave, onOpenChange }: TProps) {
  const { data } = useMessages(processMessages);
  const { actions } = useMessages(commonMessages);
  const { status } = useProcessStore();
  const { send } = useProcessStateMachine();

  function onClear() {
    send({ type: ProcessMachineEvent.CLEAR });
  }

  return (
    <div className="flex items-center justify-between gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={status === 'running'}
        className="border-destructive! text-destructive hover:border-destructive/50 hover:text-destructive/50"
        onClick={onClear}
      >
        <Trash size={10} />
        <span className="text-xs font-medium tracking-tight uppercase">{data.clearAll}</span>
      </Button>
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={() => onOpenChange?.(false)} type="button">
          {actions.cancel}
        </Button>
        <Button onClick={onSave} type="button">
          {data.saveChanges}
        </Button>
      </div>
    </div>
  );
}
