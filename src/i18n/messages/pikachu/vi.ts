import type { TPikachuMessages } from './type';

export const pikachuVi: TPikachuMessages = {
  meta: {
    title: 'Game Pikachu nối thú online',
    description:
      'Chơi Pikachu nối thú (Onet) miễn phí trên trình duyệt: nối các cặp hình giống nhau, bàn dồn theo luật riêng mỗi màn, nhiều bộ hình như phép thuật, món ăn Việt.',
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
    imageSets: {
      magic: 'Phép thuật',
      'vietnamese-food': 'Món ăn Việt',
      mythical: 'Sinh vật huyền thoại',
    },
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
};
