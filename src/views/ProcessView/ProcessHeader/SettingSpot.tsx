import SettingDialog from 'src/components/process-ui/dialogs/SettingDialog';
import { Badge } from 'src/components/shadcn/badge';
import { useProcessStore } from 'src/states/process.state';
import { useMessages } from 'src/i18n/client';
import { processMessages } from 'src/i18n/messages/process/client';

export default function SettingSpot() {
  const text = useMessages(processMessages);
  const { status } = useProcessStore();

  return (
    <div className="flex items-center gap-1">
      <Badge
        role="status"
        variant={status == 'running' ? 'success' : status == 'pause' ? 'warning' : 'info'}
        className="first-letter:uppercase"
      >
        {text.storeStatus[status]}
      </Badge>
      <SettingDialog />
    </div>
  );
}
