import { useCallback } from 'react';
import { orientBoardSize } from 'src/services/pikachu/round.utils';
import { usePikachuSend } from 'src/state-machine/pikachu.state-machine';
import { usePikachuStore } from 'src/states/pikachu.state';
import { PikachuMachineEvent } from 'src/types/pikachu.type';

/**
 * Deals a new game with the board turned to suit the screen: a 16x9 board lying across an upright
 * phone would leave pieces too small to tap. A board in play is never turned, because the rules
 * that shift it (down, left, ...) would change with it.
 */
export default function usePikachuNewGame() {
  const send = usePikachuSend();

  return useCallback(() => {
    const { metadata, fn } = usePikachuStore.getState();
    const isUpright = window.matchMedia?.('(orientation: portrait)').matches ?? false;
    fn.setMetadata(orientBoardSize(metadata, isUpright));
    send({ type: PikachuMachineEvent.CREATE, mode: 'newGame' });
  }, [send]);
}
