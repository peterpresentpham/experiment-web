import { PIKACHU_NUM_TYPES, pikachuLookalikes } from 'src/configs/pikachu.constance';
import { toast } from 'sonner';
import { getDocumentLocale } from 'src/i18n/client';
import { pikachuMessages } from 'src/i18n/messages/pikachu/client';
import { getRandom, isPositionEqual } from 'src/services';
import { soundtrack } from 'src/services/soundtrack';
import PikachuService from 'src/services/pikachu';
import { getRoundTransform } from 'src/services/pikachu/round.utils';
import { usePikachuStore } from 'src/states/pikachu.state';
import { TPosition, TSound } from 'src/types/global';
import { TMatchResult, TPikachuContext } from 'src/types/pikachu.type';

export type TMoveResolution =
  | { type: 'ignore' }
  | { type: 'select' }
  | { type: 'deselect' }
  | { type: 'invalid' }
  | { type: 'match'; path: Array<TPosition> };

export function changeBoard() {
  const state = usePikachuStore.getState();
  const { numberOfRows, numberOfColumns, numberOfLines, imgType } = state.metadata;
  const lookalikes = pikachuLookalikes[imgType];
  if (state.underBoard.length > 0) {
    const { board, underBoard, path } = PikachuService.changeStackedBoard({
      currentBoard: state.board,
      underBoard: state.underBoard,
      numberOfRows,
      numberOfColumns,
      numberOfLines,
      numTypes: PIKACHU_NUM_TYPES,
      lookalikes,
    });
    state.fn.changeBoard(board, path, underBoard);
    return;
  }
  const { board, path } = PikachuService.changeBoard({
    currentBoard: state.board,
    numberOfRows,
    numberOfColumns,
    numberOfLines,
    numTypes: PIKACHU_NUM_TYPES,
    lookalikes,
  });
  state.fn.changeBoard(board, path, state.underBoard);
}

/**
 * Decides what a click on `position` means. Cheap and side-effect free: only the single
 * `findPath` call runs here, so the path can be drawn right away.
 */
export function resolveMove(context: TPikachuContext, position: TPosition): TMoveResolution {
  const { board, metadata } = usePikachuStore.getState();
  if (board[position[0]][position[1]] == 0) return { type: 'ignore' };
  if (context.position == undefined) return { type: 'select' };
  if (isPositionEqual(context.position, position)) return { type: 'deselect' };

  const path = PikachuService.findPath({
    board,
    sourcePiece: context.position,
    targetPiece: position,
    numberOfRows: metadata.numberOfRows,
    numberOfColumns: metadata.numberOfColumns,
    numberOfLines: metadata.numberOfLines,
  });
  return path ? { type: 'match', path } : { type: 'invalid' };
}

/**
 * Removes the matched pair from a copy of the board and works out what happens next.
 * Pure with respect to the store: nothing is written until `commitMatchResult`.
 */
export function computeMatchResult(context: TPikachuContext): TMatchResult | undefined {
  if (!context.matchedPair) return undefined;
  const { board, underBoard, metadata } = usePikachuStore.getState();
  const { numberOfRows, numberOfColumns, numberOfLines, gameType, roundList } = metadata;
  const nextBoard = board.map((row) => row.slice());
  // The layer the game was created with decides the rules, not the current config.
  const isStacked = underBoard.length > 0;
  const nextUnderBoard = underBoard.map((row) => row.slice());

  const transformType = getRoundTransform(metadata);
  if (isStacked)
    PikachuService.removeStackedPair(
      {
        board: nextBoard,
        under: nextUnderBoard,
        moves: context.matchedPair,
        numberOfRows,
        numberOfColumns,
      },
      transformType
    );
  else
    PikachuService.transform(
      { board: nextBoard, moves: context.matchedPair, numberOfRows, numberOfColumns },
      transformType
    );

  let randomCounter = context.randomCounter;
  let nextRandomIndex: number | undefined;
  if (gameType == 'randomBoard' && roundList.length > 0) {
    if (randomCounter >= 5) {
      nextRandomIndex = getRandom(roundList.length);
      randomCounter = 1;
      if (isStacked)
        PikachuService.formatStackedBoard(
          { board: nextBoard, under: nextUnderBoard, numberOfRows, numberOfColumns },
          roundList[nextRandomIndex]
        );
      else
        PikachuService.format(
          { board: nextBoard, numberOfRows, numberOfColumns },
          roundList[nextRandomIndex]
        );
    } else randomCounter += 1;
  }

  const possiblePath = PikachuService.findPathWithoutTarget({
    board: nextBoard,
    numberOfRows,
    numberOfColumns,
    numberOfLines,
  });
  const outcome = possiblePath ? 'continue' : possiblePath === null ? 'outOfMove' : 'cleared';
  return {
    board: nextBoard,
    underBoard: nextUnderBoard,
    suggestion: possiblePath || undefined,
    outcome,
    randomCounter,
    randomRoundListIndex: nextRandomIndex,
  };
}

export function commitMatchResult(result: TMatchResult | undefined) {
  if (!result) return;
  const { fn } = usePikachuStore.getState();
  if (result.randomRoundListIndex != undefined)
    fn.setMetadata({ randomRoundListIndex: result.randomRoundListIndex });
  if (result.outcome == 'continue' && result.suggestion)
    fn.movePath(result.board, result.suggestion, result.underBoard);
  else fn.move(result.board, result.underBoard);
}

export function notifyOutOfMove() {
  soundtrack.play({ type: TSound.NO_MOVE });
  void pikachuMessages.load(getDocumentLocale()).then((text) => toast.warning(text.outOfMove));
}

export function notifyWin() {
  soundtrack.play({ type: TSound.WIN });
  void pikachuMessages.load(getDocumentLocale()).then((text) => toast.success(text.win));
}
