import GameInstructionDialog from 'src/components/AppDialog/GameInstructionDialog';
import { DIALOG_KEY } from 'src/configs/constance';
import GameToolbar from 'src/components/games/GameToolbar';
import { Badge } from 'src/components/shadcn/badge';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { snakeMessages } from 'src/i18n/messages/snake/client';
import { bestScoreKey, isSnakeInProgress, useSnakeStore } from 'src/states/snake.state';
import { TSnakeSpeed, TSnakeWallMode } from 'src/types/snake.type';
import SnakeOptionGroup from './SnakeOptionGroup';

const SPEEDS: TSnakeSpeed[] = ['slow', 'normal', 'fast'];
const WALL_MODES: TSnakeWallMode[] = ['solid', 'wrap'];

export default function SnakeHeader() {
  const text = useMessages(snakeMessages);
  const { actions } = useMessages(commonMessages);
  const { speed, wallMode, status, bestScores, game, fn } = useSnakeStore();
  const isLocked = isSnakeInProgress(status);

  return (
    <GameToolbar
      title={text.title}
      status={
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">{text.status.score(game.score)}</Badge>
          <Badge variant="secondary">
            {text.status.best(bestScores[bestScoreKey(speed, wallMode)] ?? 0)}
          </Badge>
        </div>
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
            <Button size="sm" variant="outline" onClick={fn.toggle}>
              {text.actions.pause}
            </Button>
          )}
          <Button size="sm" onClick={fn.reset}>
            {actions.newGame}
          </Button>
        </>
      }
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <SnakeOptionGroup
          label={text.settings.speed}
          options={SPEEDS}
          names={text.speeds}
          value={speed}
          disabled={isLocked}
          onChange={fn.setSpeed}
        />
        <SnakeOptionGroup
          label={text.settings.walls}
          options={WALL_MODES}
          names={text.wallModes}
          value={wallMode}
          disabled={isLocked}
          onChange={fn.setWallMode}
        />
      </div>
    </GameToolbar>
  );
}
