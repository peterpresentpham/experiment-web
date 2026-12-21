import type { TBlocksMessages } from './type';

export const blocksVi: TBlocksMessages = {
  meta: {
    title: 'Xếp gạch: chơi online miễn phí',
    description:
      'Chơi xếp gạch miễn phí trên trình duyệt: xếp các khối đang rơi để xoá hàng, có ô giữ khối, bóng báo điểm rơi và tốc độ tăng dần.',
  },
  title: 'Xếp gạch',
  status: {
    score: (score) => `Điểm ${score}`,
    lines: (lines) => `Hàng ${lines}`,
    level: (level) => `Cấp ${level}`,
    best: (score) => `Kỷ lục ${score}`,
    over: (score) => `Thua cuộc với ${score} điểm.`,
    newBest: 'Kỷ lục mới!',
  },
  overlay: { ready: 'Nhấn Space để bắt đầu', paused: 'Tạm dừng', over: 'Thua cuộc' },
  actions: { start: 'Bắt đầu', pause: 'Tạm dừng', resume: 'Chơi tiếp' },
  board: { label: (lines, score) => `Bàn xếp gạch: đã xoá ${lines} hàng, ${score} điểm` },
  preview: {
    hold: 'Giữ',
    next: 'Tiếp',
    holdLabel: (kind) => (kind ? `Khối đang giữ: ${kind}` : 'Chưa giữ khối nào'),
    nextLabel: (kinds) => `Các khối tiếp theo: ${kinds.join(', ')}`,
  },
  pad: {
    label: 'Nút điều khiển',
    left: 'Sang trái',
    right: 'Sang phải',
    down: 'Xuống',
    rotate: 'Xoay',
    drop: 'Thả xuống',
    hold: 'Giữ khối',
  },
  instruction: {
    title: 'Cách chơi Xếp gạch',
    rules: [
      'Di chuyển và xoay các khối đang rơi để lấp kín hàng ngang; hàng kín sẽ được xoá.',
      'Xoá nhiều hàng một lúc được nhiều điểm hơn hẳn.',
      'Cứ 10 hàng thì lên một cấp và khối rơi nhanh hơn.',
      'Ván kết thúc khi gạch chồng lên đến đỉnh.',
      'Bạn có thể giữ lại một khối để đổi sau, mỗi khối đang rơi được đổi một lần.',
    ],
    controls: [
      'Mũi tên trái, phải (hoặc A, D) để di chuyển; mũi tên xuống (hoặc S) để rơi nhanh.',
      'Mũi tên lên, W hoặc X xoay theo chiều kim đồng hồ; Z xoay ngược lại.',
      'Space thả khối xuống ngay; C giữ khối.',
      'P hoặc Escape để tạm dừng.',
      'Trên màn hình cảm ứng, dùng các nút trên màn hình.',
    ],
  },
};
