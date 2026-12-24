'use client';

import { Lightbulb, RotateCcw, Shuffle } from 'lucide-react';
import { ComponentProps } from 'react';
import PikachuConfigDialog from 'src/components/AppDialog/PikachuConfigDialog';
import PikachuInstructionDialog from 'src/components/AppDialog/PikachuInstructionDialog';
import GameToolbar from 'src/components/games/GameToolbar';
import ToolbarButton from 'src/components/games/ToolbarButton';
import { Badge } from 'src/components/shadcn/badge';
import usePikachuNewGame from 'src/hooks/usePikachuNewGame';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { formatClock } from 'src/services';
import { getRoundTransform } from 'src/services/pikachu/round.utils';
import { COMBO_SECONDS } from 'src/services/pikachu/score.utils';
import { usePikachuSend } from 'src/state-machine/pikachu.state-machine';
import { usePikachuStore } from 'src/states/pikachu.state';
import { TSound } from 'src/types/global';
import { PikachuMachineEvent } from 'src/types/pikachu.type';

export default function HeaderConfig(props: ComponentProps<'div'>) {
  const { metadata, underBoard, play, bestScore } = usePikachuStore();
  const send = usePikachuSend();
  const startNewGame = usePikachuNewGame();
  const text = useMessages(pikachuMessages);
  const { actions } = useMessages(commonMessages);

  // Only while the next match can still continue it.
  const isComboOn =
    play.combo > 1 && play.lastMatchAt !== null && play.elapsed - play.lastMatchAt <= COMBO_SECONDS;
  const transformTitle = text.transforms[getRoundTransform(metadata)];
  const modeLabel =
    metadata.gameType != 'randomBoard'
      ? text.round(metadata.round, transformTitle)
      : text.randomType(transformTitle);
  // Follows the board being played (its hidden layer), not the draft in the config dialog.
  const roundLabel = underBoard.length > 0 ? `${modeLabel} · ${text.config.stacked}` : modeLabel;

  return (
    <GameToolbar
      {...props}
      title={text.title}
      stats={
        <>
          <Badge variant="secondary" className="text-sm tabular-nums">
            {text.score(play.score)}
          </Badge>
          {isComboOn && (
            <Badge key={play.combo} variant="warning" className="animate-in zoom-in-125">
              {text.combo(play.combo)}
            </Badge>
          )}
          <Badge variant="outline" className="text-sm tabular-nums">
            {text.best(bestScore)}
          </Badge>
          <Badge variant="outline" role="timer" aria-label={text.time} className="tabular-nums">
            {formatClock(play.elapsed)}
          </Badge>
          <Badge variant="outline" role="status">
            {roundLabel}
          </Badge>
        </>
      }
      tools={
        <>
          <PikachuConfigDialog />
          <PikachuInstructionDialog />
        </>
      }
      actions={
        <>
          <ToolbarButton
            icon={Lightbulb}
            label={text.hint}
            sound={TSound.HINT}
            onClick={() => send({ type: PikachuMachineEvent.SHOW_HINT })}
          />
          <ToolbarButton
            icon={Shuffle}
            label={text.changeBoard}
            sound={TSound.SHUFFLE}
            onClick={() => send({ type: PikachuMachineEvent.CHANGE })}
          />
          <ToolbarButton
            icon={RotateCcw}
            label={actions.newGame}
            sound={TSound.SHUFFLE}
            onClick={startNewGame}
          />
        </>
      }
    />
  );
}
