import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'src/components/shadcn/select';
import { useMessages } from 'src/i18n/client';
import { processMessages } from 'src/i18n/messages/process/client';
import { useProcessStateMachine } from 'src/state-machine/process.state-machine';
import { useProcessStore } from 'src/states/process.state';
import { ProcessMachineEvent } from 'src/types/process.type';

// Real milliseconds per simulated time slice, by speed.
const SPEEDS = [
  { interval: 2000, label: '0.5x' },
  { interval: 1000, label: '1x' },
  { interval: 500, label: '2x' },
  { interval: 250, label: '4x' },
];

export default function SpeedSelect() {
  const { speed } = useMessages(processMessages);
  const interval = useProcessStore((state) => state.interval);
  const setMetadata = useProcessStore((state) => state.fn.setMetadata);
  const { send } = useProcessStateMachine();

  function onChange(value: string) {
    const next = Number(value);
    setMetadata({ interval: next });
    send({ type: ProcessMachineEvent.SET_METADATA, interval: next });
  }

  return (
    <Select value={String(interval)} onValueChange={onChange}>
      <SelectTrigger aria-label={speed} title={speed}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {SPEEDS.map((item) => (
          <SelectItem key={item.interval} value={String(item.interval)}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
