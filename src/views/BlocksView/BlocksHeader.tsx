import { Pause, RotateCcw } from 'lucide-react';
import GameInstructionDialog from 'src/components/AppDialog/GameInstructionDialog';
import GameToolbar from 'src/components/games/GameToolbar';
import ToolbarButton from 'src/components/games/ToolbarButton';
import { DIALOG_KEY } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { blocksMessages } from 'src/i18n/messages/blocks/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { useBlocksStore } from 'src/states/blocks.state';
import BlocksStats from './BlocksStats';

export default function BlocksHeader() {
  const text = useMessages(blocksMessages);
  const { actions } = useMessages(commonMessages);
  const { status, fn } = useBlocksStore();
  const isInProgress = status === 'playing' || status === 'paused';

  return (
    <GameToolbar
      title={text.title}
      tools={
        <GameInstructionDialog
          dialogKey={DIALOG_KEY.blocksInstructionDialog}
          instruction={text.instruction}
        />
      }
      actions={
        isInProgress && (
          <>
            {status === 'playing' && (
              <ToolbarButton icon={Pause} label={text.actions.pause} onClick={fn.toggle} />
            )}
            <ToolbarButton icon={RotateCcw} label={actions.newGame} onClick={fn.reset} />
          </>
        )
      }
    >
      <BlocksStats />
    </GameToolbar>
  );
}
