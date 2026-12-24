import { DialogProps } from '@radix-ui/react-dialog';
import { Settings } from 'lucide-react';
import { useState } from 'react';
import IconButton from 'src/components/buttons/IconButton';
import BaseInput from 'src/components/input/BaseInput';
import OptionGroup from 'src/components/input/OptionGroup';
import { Button } from 'src/components/shadcn/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from 'src/components/shadcn/dialog';
import { ProcessSchedulerConfigs } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { processMessages } from 'src/i18n/messages/process/client';
import { useProcessStore } from 'src/states/process.state';

export default function SettingDialog(props: DialogProps) {
  const {
    mode,
    maxBlockTaskPerSlice,
    fn: { setMetadata },
  } = useProcessStore();

  const [localMode, setLocalMode] = useState(mode);
  const [localMaxBlock, setLocalMaxBlock] = useState(maxBlockTaskPerSlice);
  const [open, setOpen] = useState(false);
  const { settings, schedulers } = useMessages(processMessages);
  const { actions } = useMessages(commonMessages);

  // Each opening starts from the saved settings.
  function onOpenChange(next: boolean) {
    if (next) {
      setLocalMode(mode);
      setLocalMaxBlock(maxBlockTaskPerSlice);
    }
    setOpen(next);
  }

  const onSave = () => {
    setMetadata({ mode: localMode, maxBlockTaskPerSlice: localMaxBlock });
    setOpen(false);
  };

  return (
    <Dialog {...props} open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <IconButton aria-label={settings.open}>
          <Settings size={18} />
        </IconButton>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader>{settings.title}</DialogHeader>
        <p className="text-sm font-semibold">{settings.scheduler}</p>
        <OptionGroup
          label={settings.scheduler}
          options={Object.values(ProcessSchedulerConfigs).map(({ id, coming }) => ({
            value: id,
            label: schedulers[id],
            disabled: coming,
          }))}
          value={localMode}
          onChange={setLocalMode}
        />

        <p className="border-t pt-2 text-sm font-semibold">{settings.maxBlockTasks}</p>
        <BaseInput
          value={localMaxBlock}
          name="input-max-block"
          type="number"
          min={1}
          max={5}

          onChange={(event) => {
            const value = parseInt(event.target.value);
            if (isNaN(value)) return;
            const validatedValue = Math.min(Math.max(value, 1), 5);
            setLocalMaxBlock(validatedValue);
          }}
        />
        <DialogFooter>
          <Button onClick={onSave}>{actions.save}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
