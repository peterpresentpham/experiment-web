import type { TRubikSolverMessages } from './type';

export const rubikSolverVi: TRubikSolverMessages = {
  title: 'Giải Rubik',
  metaTitle: 'Giải Rubik 3x3 online theo màu khối của bạn',
  description:
    'Tô màu khối Rubik 3x3 đang xáo của bạn, hoặc quét bằng camera, rồi xem lời giải khoảng 20 nước trên khối 3D.',
  breadcrumb: 'giải khối',
  intro:
    'Tô đủ màu các ô của khối (hoặc quét bằng camera), rồi bấm Giải. Trang sẽ tìm lời giải khoảng 20 nước và phát từng nước trên khối 3D bên dưới.',
  hold: 'Cầm khối mặt vàng lên trên, mặt xanh lá ra trước, giống trong bài hướng dẫn. Ô giữa không bao giờ đổi chỗ nên đã được tô sẵn.',
  colors: { U: 'vàng', D: 'trắng', F: 'xanh lá', B: 'xanh dương', R: 'cam', L: 'đỏ' },
  palette: 'Màu tô',
  sticker: (color, face, index) => `Mặt ${face}, ô ${index + 1}: ${color}`,
  solve: 'Giải',
  solving: 'Đang giải…',
  scramble: 'Xáo ngẫu nhiên',
  reset: 'Đặt lại',
  scan: 'Quét bằng camera',
  solved: 'Khối đã được giải sẵn rồi.',
  solution: (moves) => `Lời giải: ${moves} nước`,
  uncertain: 'Các ô viền nét đứt khó phân biệt màu trong ảnh: hãy so lại với khối thật.',
  failed: 'Không khởi động được bộ giải. Hãy tải lại trang rồi thử lại.',
  errors: {
    colorCount: (color, count) => `Đang có ${count} ô màu ${color}; mỗi màu phải có đúng 9 ô.`,
    center: 'Có ô giữa bị sai màu.',
    invalidPiece: 'Viên được đánh dấu có tổ hợp màu không viên thật nào có.',
    duplicatePiece: 'Các viên được đánh dấu bị trùng nhau.',
    cornerTwist:
      'Có một viên góc bị xoay tại chỗ: không cách xoay nào ra được trạng thái này. Hãy kiểm tra lại màu các viên góc, hoặc tháo viên góc ra lắp lại cho đúng.',
    edgeFlip:
      'Có một viên cạnh bị lật tại chỗ: không cách xoay nào ra được trạng thái này. Hãy kiểm tra lại màu các viên cạnh.',
    parity:
      'Có hai viên bị đổi chỗ cho nhau: không cách xoay nào ra được trạng thái này. Hãy kiểm tra xem đã tô đúng vị trí chưa.',
  },
  scanner: {
    title: 'Quét khối Rubik',
    step: (index, total) => `Mặt ${index}/${total}`,
    faces: {
      F: 'Mặt xanh lá hướng vào camera, mặt vàng ở trên.',
      R: 'Mặt cam hướng vào camera, mặt vàng ở trên.',
      B: 'Mặt xanh dương hướng vào camera, mặt vàng ở trên.',
      L: 'Mặt đỏ hướng vào camera, mặt vàng ở trên.',
      U: 'Mặt vàng hướng vào camera, mặt xanh dương ở trên.',
      D: 'Mặt trắng hướng vào camera, mặt xanh lá ở trên.',
    },
    capture: 'Chụp',
    retake: 'Chụp lại mặt trước',
    cancel: 'Huỷ',
    starting: 'Đang mở camera…',
    cameraError:
      'Không dùng được camera. Hãy cho phép trình duyệt truy cập camera, hoặc tô màu bằng tay.',
    privacy: 'Ảnh chỉ được xử lý trên máy này, không tải lên đâu cả.',
  },
};
