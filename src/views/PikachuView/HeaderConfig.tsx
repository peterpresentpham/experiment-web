'use client';

import { ComponentProps } from 'react';
import PikachuConfigDialog from 'src/components/AppDialog/PikachuConfigDialog';
import PikachuInstructionDialog from 'src/components/AppDialog/PikachuInstructionDialog';
import GameToolbar from 'src/components/games/GameToolbar';
import { Badge } from 'src/components/shadcn/badge';
import { Button } from 'src/components/shadcn/button';
import { useMessages } from 'src/i18n/client';
import { commonMessages } from 'src/i18n/messages/common/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { getRoundTransform } from 'src/services/pikachu/round.utils';
import { usePikachuSend } from 'src/state-machine/pikachu.state-machine';
import { usePikachuStore } from 'src/states/pikachu.state';
import { TSound } from 'src/types/global';
import { PikachuMachineEvent } from 'src/types/pikachu.type';

export default function HeaderConfig(props: ComponentProps<'div'>) {
  const { metadata, underBoard } = usePikachuStore();
  const send = usePikachuSend();
  const text = useMessages(pikachuMessages);
  const { actions } = useMessages(commonMessages);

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
      status={
        <Badge variant="secondary" role="status">
          {roundLabel}
        </Badge>
      }
      tools={
        <>
          <PikachuConfigDialog />
          <PikachuInstructionDialog />
        </>
      }
      actions={
        <>
          <Button
            size="sm"
            variant="outline"
            sound={TSound.HINT}
            onClick={() => send({ type: PikachuMachineEvent.SHOW_HINT })}
          >
            {text.hint}
          </Button>
          <Button
            size="sm"
            variant="outline"
            sound={TSound.SHUFFLE}
            onClick={() => send({ type: PikachuMachineEvent.CHANGE })}
          >
            {text.changeBoard}
          </Button>
          <Button
            size="sm"
            sound={TSound.SHUFFLE}
            onClick={() => send({ type: PikachuMachineEvent.CREATE, mode: 'newGame' })}
          >
            {actions.newGame}
          </Button>
        </>
      }
    />
  );
}
