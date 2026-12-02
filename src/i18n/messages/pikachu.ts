import { TPikachuImg, TPikachuTransform } from 'src/types/pikachu.type';
import { defineMessages } from '../define';

export const pikachuMessages = defineMessages<{
  meta: { title: string; description: string };
  title: string;
  transforms: Record<TPikachuTransform, string>;
  round: (round: number, transform: string) => string;
  randomType: (transform: string) => string;
  hint: string;
  changeBoard: string;
  outOfMove: string;
  win: string;
  piece: (value: number, row: number, column: number) => string;
  config: {
    title: string;
    board: string;
    imageType: string;
    imageSets: Record<TPikachuImg, string>;
    lines: string;
    rounds: string;
    roundsHint: string;
    roundsRandomHint: string;
    unusedHint: string;
    reset: string;
    removeRound: string;
    gameType: string;
    normal: string;
    normalHint: string;
    randomBoard: string;
    randomBoardHint: string;
    extra: string;
    stacked: string;
    stackedHint: string;
  };
  instruction: { title: string };
}>({
  en: {
    meta: {
      title: 'Pikachu',
      description: 'Pikachu (Onet) tile matching with board transforms between rounds.',
    },
    title: 'Pikachu',
    transforms: {
      normal: 'Normal',
      fallDown: 'Fall down',
      fallUp: 'Fall up',
      shiftLeft: 'Shift left',
      shiftRight: 'Shift right',
      splitHorizontally: 'Split horizontally',
      mergeHorizontally: 'Merge horizontally',
      splitVertically: 'Split vertically',
      mergeVertically: 'Merge vertically',
      shiftUpLeft: 'Shift up left',
      shiftUpRight: 'Shift up right',
      shiftDownLeft: 'Shift down left',
      shiftDownRight: 'Shift down right',
      spreadOut: 'Spread out',
      collapseToCenter: 'Collapse to center',
    },
    round: (round, transform) => `Round ${round} · ${transform}`,
    randomType: (transform) => `Shuffle · ${transform}`,
    hint: 'Hint',
    changeBoard: 'Change board',
    outOfMove: 'No moves left, the board was shuffled',
    win: 'You win!',
    piece: (value, row, column) => `Piece ${value}, row ${row}, column ${column}`,
    config: {
      title: 'Pikachu config',
      board: 'Board config',
      imageType: 'Image type',
      imageSets: { magic: 'Magic items', 'vietnamese-food': 'Vietnamese food' },
      lines: 'Number of lines',
      rounds: 'Board shift rules',
      roundsHint: 'Drag to reorder: round 1 uses the first rule, round 2 the second, and so on.',
      roundsRandomHint: 'A rule is picked at random from this list.',
      unusedHint: 'Unused rules: drag one into the list below to use it.',
      reset: 'Reset',
      removeRound: 'Remove round',
      gameType: 'Game type',
      normal: 'Normal',
      normalHint:
        'Clear the board to reach the next round. After each match the board shifts by the rule of the current round.',
      randomBoard: 'Shuffle',
      randomBoardHint:
        'A single board: clear it to win. The shift rule is picked at random and changes every 5 matches.',
      extra: 'Extra option',
      stacked: 'Stacked',
      stackedHint:
        'Some pieces hide another piece underneath. Clearing such a piece shows the hidden one in its place instead of leaving an empty cell.',
    },
    instruction: {
      title: 'Pikachu instructions',
    },
  },
  vi: {
    meta: {
      title: 'Pikachu',
      description: 'Game nối thú Pikachu (Onet), bàn cờ biến đổi sau mỗi màn.',
    },
    title: 'Pikachu',
    transforms: {
      normal: 'Bình thường',
      fallDown: 'Rơi xuống',
      fallUp: 'Dồn lên',
      shiftLeft: 'Dồn trái',
      shiftRight: 'Dồn phải',
      splitHorizontally: 'Tách ngang',
      mergeHorizontally: 'Gộp ngang',
      splitVertically: 'Tách dọc',
      mergeVertically: 'Gộp dọc',
      shiftUpLeft: 'Dồn lên trái',
      shiftUpRight: 'Dồn lên phải',
      shiftDownLeft: 'Dồn xuống trái',
      shiftDownRight: 'Dồn xuống phải',
      spreadOut: 'Toả ra góc',
      collapseToCenter: 'Dồn vào giữa',
    },
    round: (round, transform) => `Màn ${round} · ${transform}`,
    randomType: (transform) => `Xáo trộn · ${transform}`,
    hint: 'Gợi ý',
    changeBoard: 'Đổi bàn',
    outOfMove: 'Hết nước đi, đã tự động đổi bàn',
    win: 'Bạn thắng!',
    piece: (value, row, column) => `Hình ${value}, hàng ${row}, cột ${column}`,
    config: {
      title: 'Cài đặt Pikachu',
      board: 'Kích thước bàn',
      imageType: 'Bộ hình',
      imageSets: { magic: 'Phép thuật', 'vietnamese-food': 'Món ăn Việt' },
      lines: 'Số đoạn nối',
      rounds: 'Luật dồn bàn',
      roundsHint:
        'Kéo để đổi thứ tự: màn 1 dùng luật thứ nhất, màn 2 dùng luật thứ hai, cứ thế tiếp.',
      roundsRandomHint: 'Luật được chọn ngẫu nhiên trong danh sách này.',
      unusedHint: 'Luật chưa dùng: kéo vào danh sách bên dưới để dùng.',
      reset: 'Đặt lại',
      removeRound: 'Xoá màn',
      gameType: 'Kiểu chơi',
      normal: 'Thường',
      normalHint: 'Ăn hết bàn để qua màn. Sau mỗi lần ăn, bàn dồn theo luật của màn đang chơi.',
      randomBoard: 'Xáo trộn',
      randomBoardHint:
        'Chỉ một bàn, ăn hết là thắng. Luật dồn bàn được chọn ngẫu nhiên và đổi sau mỗi 5 lần ăn.',
      extra: 'Tuỳ chọn thêm',
      stacked: 'Xếp chồng',
      stackedHint:
        'Một số quân có quân khác ẩn bên dưới. Ăn quân đó thì quân ẩn hiện ra tại chỗ thay vì để lại ô trống.',
    },
    instruction: {
      title: 'Hướng dẫn Pikachu',
    },
  },
});
