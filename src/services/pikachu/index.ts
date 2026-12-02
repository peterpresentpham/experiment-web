import { changePikachuBoard, createNewPikachuBoard } from './board.utils';
import { pikachuBoardFormat } from './format.utils';
import { findPath, findPathWithoutTarget } from './move.utils';
import {
  changeStackedBoard,
  createUnderBoard,
  formatStackedBoard,
  removeStackedPair,
} from './stack.utils';
import { pikachuBoardTransform } from './transform.utils';

const PikachuService = {
  format: pikachuBoardFormat,
  transform: pikachuBoardTransform,
  findPath: findPath,
  findPathWithoutTarget: findPathWithoutTarget,
  createNewBoard: createNewPikachuBoard,
  changeBoard: changePikachuBoard,
  createUnderBoard,
  removeStackedPair,
  formatStackedBoard,
  changeStackedBoard,
};

export default PikachuService;
