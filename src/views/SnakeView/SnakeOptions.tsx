import OptionGroup from 'src/components/input/OptionGroup';
import { useMessages } from 'src/i18n/client';
import { snakeMessages } from 'src/i18n/messages/snake/client';
import { useSnakeStore } from 'src/states/snake.state';
import { TSnakeSpeed, TSnakeWallMode } from 'src/types/snake.type';

const SPEEDS: TSnakeSpeed[] = ['slow', 'normal', 'fast'];
const WALL_MODES: TSnakeWallMode[] = ['solid', 'wrap'];

/** Shown between games only: they are locked while one is in progress. */
export default function SnakeOptions() {
  const text = useMessages(snakeMessages);
  const { speed, wallMode, fn } = useSnakeStore();

  return (
    <div className="flex flex-col items-center gap-2">
      <OptionGroup
        label={text.settings.speed}
        options={SPEEDS.map((value) => ({ value, label: text.speeds[value] }))}
        value={speed}
        onChange={fn.setSpeed}
      />
      <OptionGroup
        label={text.settings.walls}
        options={WALL_MODES.map((value) => ({
          value,
          label: `${text.settings.walls}: ${text.wallModes[value]}`,
        }))}
        value={wallMode}
        onChange={fn.setWallMode}
      />
    </div>
  );
}
