import { Settings } from 'lucide-react';
import dynamic from 'next/dynamic';
import IconDialogTrigger from 'src/components/AppDialog/components/IconDialogTrigger';
import { Dialog, DialogContent, DialogHeader } from 'src/components/shadcn/dialog';
import { DIALOG_KEY } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { useDialogStore } from 'src/states/dialog.state';
import PikachuConfigProvider from './pikachuConfig.context';

// Drag and drop is only needed once the dialog opens, so it is left out of the first load.
const ConfigForm = dynamic(() => import('./ConfigForm'), {
  ssr: false,
  loading: () => <div className="h-96 animate-pulse rounded-md bg-muted" />,
});

function PikachuConfigDialogLayout() {
  const { dialog, setDialog } = useDialogStore();
  const { config: text } = useMessages(pikachuMessages);
  const { actions } = useMessages(commonMessages);

  return (
    <Dialog
      open={dialog[DIALOG_KEY.pikachuConfigDialog]}
      onOpenChange={(open) => setDialog(DIALOG_KEY.pikachuConfigDialog, open)}
    >
      <IconDialogTrigger label={actions.config} icon={Settings} />
      <DialogContent>
        <DialogHeader>{text.title}</DialogHeader>
        <ConfigForm />
      </DialogContent>
    </Dialog>
  );
}

// The provider stays outside the dialog so the draft survives closing it.
export default function PikachuConfigDialog() {
  return (
    <PikachuConfigProvider>
      <PikachuConfigDialogLayout />
    </PikachuConfigProvider>
  );
}
