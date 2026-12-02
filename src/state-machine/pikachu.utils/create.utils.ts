import { PIKACHU_NUM_TYPES, PIKACHU_STACK_RATIO } from 'src/configs/pikachu.constance';
import PikachuService from 'src/services/pikachu';
import { usePikachuStore } from 'src/states/pikachu.state';
import { TPikachuCreateEvent } from 'src/types/pikachu.type';

export function createPikachuBoard({ mode }: Pick<TPikachuCreateEvent, 'mode'>) {
  const { metadata, fn } = usePikachuStore.getState();
  const { numberOfRows, numberOfColumns, numberOfLines, stacked } = metadata;
  const { board, path } = PikachuService.createNewBoard({
    numberOfRows,
    numberOfColumns,
    numberOfLines,
    numTypes: PIKACHU_NUM_TYPES,
  });
  const underBoard = stacked
    ? PikachuService.createUnderBoard({
        numberOfRows,
        numberOfColumns,
        numTypes: PIKACHU_NUM_TYPES,
        ratio: PIKACHU_STACK_RATIO,
      })
    : [];
  fn.createBoard(mode, board, path, underBoard);
}
