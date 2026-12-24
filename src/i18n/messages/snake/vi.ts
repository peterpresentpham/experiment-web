import type { TSnakeMessages } from './type';

export const snakeVi: TSnakeMessages = {
  meta: {
    title: 'Rắn săn mồi: chơi online miễn phí',
    description:
      'Chơi rắn săn mồi kinh điển miễn phí trên trình duyệt: ba tốc độ, tường chặn hoặc đi xuyên tường, bảng kỷ lục, chơi được bằng bàn phím và cảm ứng.',
  },
  title: 'Rắn săn mồi',
  settings: { speed: 'Tốc độ', walls: 'Tường' },
  speeds: { slow: 'Chậm', normal: 'Vừa', fast: 'Nhanh' },
  wallModes: { solid: 'Chặn', wrap: 'Đi xuyên' },
  status: {
    score: (score) => `Điểm ${score}`,
    best: (score) => `Kỷ lục ${score}`,
    over: (score) => `Thua cuộc với ${score} điểm.`,
    won: (score) => `Bạn đã lấp kín bàn với ${score} điểm!`,
    newBest: 'Kỷ lục mới!',
  },
  overlay: {
    ready: 'Nhấn Space, phím mũi tên hoặc vuốt để bắt đầu',
    readyTouch: 'Vuốt trên bàn hoặc bấm nút để bắt đầu',
    paused: 'Tạm dừng',
  },
  actions: { start: 'Bắt đầu', pause: 'Tạm dừng', resume: 'Chơi tiếp' },
  board: { label: (length, score) => `Bàn rắn săn mồi: dài ${length}, ${score} điểm` },
  pad: { label: 'Nút điều hướng', up: 'Lên', down: 'Xuống', left: 'Trái', right: 'Phải' },
  instruction: {
    title: 'Cách chơi Rắn săn mồi',
    rules: [
      'Ăn mồi để dài ra và được một điểm. Điểm càng cao, rắn càng nhanh.',
      'Đâm vào thân mình là thua.',
      'Tường chặn cũng làm bạn thua; ở chế độ đi xuyên, rắn quay lại từ phía đối diện.',
      'Lấp kín cả bàn để chiến thắng.',
    ],
    controls: [
      'Điều khiển bằng phím mũi tên hoặc W, A, S, D.',
      'Nhấn Space để bắt đầu, tạm dừng hoặc chơi tiếp.',
      'Trên màn hình cảm ứng, vuốt trên bàn hoặc dùng các nút mũi tên.',
      'Chỉ đổi được tốc độ và tường khi không có ván đang chơi.',
    ],
  },
};
