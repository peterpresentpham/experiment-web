import GameInstructionDialog from 'src/components/AppDialog/GameInstructionDialog';
import { DIALOG_KEY } from 'src/configs/constance';
import GameToolbar from 'src/components/games/GameToolbar';
import { Badge } from 'src/components/shadcn/badge';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { blocksMessages } from 'src/i18n/messages/blocks/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { blocksLevel } from 'src/services/blocks/game.utils';
import { useBlocksStore } from 'src/states/blocks.state';

export default function BlocksHeader() {
  const text = useMessages(blocksMessages);
  const { actions } = useMessages(commonMessages);
  const { game, status, bestScore, fn } = useBlocksStore();

  return (
    <GameToolbar
      title={text.title}
      status={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{text.status.score(game.score)}</Badge>
          <Badge variant="secondary">{text.status.lines(game.lines)}</Badge>
          <Badge variant="secondary">{text.status.level(blocksLevel(game.lines))}</Badge>
          <Badge variant="secondary">{text.status.best(bestScore)}</Badge>
        </div>
      }
      tools={
        <GameInstructionDialog
          dialogKey={DIALOG_KEY.blocksInstructionDialog}
          instruction={text.instruction}
        />
      }
      actions={
        <>
          {status === 'playing' && (
            <Button size="sm" variant="outline" onClick={fn.toggle}>
              {text.actions.pause}
            </Button>
          )}
          <Button size="sm" onClick={fn.reset}>
            {actions.newGame}
          </Button>
        </>
      }
    />
  );
}
