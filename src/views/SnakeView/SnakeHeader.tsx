import { Pause, RotateCcw } from 'lucide-react';
import GameInstructionDialog from 'src/components/AppDialog/GameInstructionDialog';
import GameToolbar from 'src/components/games/GameToolbar';
import ToolbarButton from 'src/components/games/ToolbarButton';
import { Badge } from 'src/components/shadcn/badge';
import { DIALOG_KEY } from 'src/configs/constance';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { snakeMessages } from 'src/i18n/messages/snake/client';
import { bestScoreKey, isSnakeInProgress, useSnakeStore } from 'src/states/snake.state';

export default function SnakeHeader() {
  const text = useMessages(snakeMessages);
  const { actions } = useMessages(commonMessages);
  const { speed, wallMode, status, bestScores, game, fn } = useSnakeStore();

  return (
    <GameToolbar
      title={text.title}
      stats={
        <>
          <Badge variant="secondary" className="text-sm tabular-nums">
            {text.status.score(game.score)}
          </Badge>
          <Badge variant="outline" className="text-sm tabular-nums">
            {text.status.best(bestScores[bestScoreKey(speed, wallMode)] ?? 0)}
          </Badge>
          {isSnakeInProgress(status) && (
            <span className="text-xs text-muted-foreground">
              {text.speeds[speed]} · {text.settings.walls}: {text.wallModes[wallMode]}
            </span>
          )}
        </>
      }
      tools={
        <GameInstructionDialog
          dialogKey={DIALOG_KEY.snakeInstructionDialog}
          instruction={text.instruction}
        />
      }
      actions={
        <>
          {status === 'playing' && (
            <ToolbarButton icon={Pause} label={text.actions.pause} onClick={fn.toggle} />
          )}
          {isSnakeInProgress(status) && (
            <ToolbarButton icon={RotateCcw} label={actions.newGame} onClick={fn.reset} />
          )}
        </>
      }
    />
  );
}
