import { Info } from 'lucide-react';
import IconDialogTrigger from 'src/components/AppDialog/components/IconDialogTrigger';
import { Dialog, DialogContent, DialogHeader } from 'src/components/shadcn/dialog';
import { DIALOG_KEY } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { useDialogStore } from 'src/states/dialog.state';

type TProps = {
  dialogKey: DIALOG_KEY;
  instruction: { title: string; rules: readonly string[]; controls: readonly string[] };
};

export default function GameInstructionDialog({ dialogKey, instruction }: TProps) {
  const { dialog, setDialog } = useDialogStore();
  const { actions } = useMessages(commonMessages);

  return (
    <Dialog open={dialog[dialogKey]} onOpenChange={(open) => setDialog(dialogKey, open)}>
      <IconDialogTrigger label={actions.instructions} icon={Info} />
      <DialogContent>
        <DialogHeader>{instruction.title}</DialogHeader>
        <div className="flex flex-col gap-4 text-sm">
          {[instruction.rules, instruction.controls].map((items, group) => (
            <ul key={group} className="list-disc space-y-1.5 pl-5">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
