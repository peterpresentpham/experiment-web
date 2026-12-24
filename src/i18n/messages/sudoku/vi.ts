import type { TSudokuMessages } from './type';

export const sudokuVi: TSudokuMessages = {
  meta: {
    title: 'Chơi Sudoku online miễn phí',
    description:
      'Chơi Sudoku miễn phí trên trình duyệt: bốn mức độ khó, bàn hằng ngày, ghi chú bút chì, đi lại và gợi ý có giải thích kỹ thuật giải.',
  },
  title: 'Sudoku',
  difficulty: { easy: 'Dễ', medium: 'Vừa', hard: 'Khó', expert: 'Rất khó' },
  modes: { random: 'Ngẫu nhiên', daily: 'Hằng ngày' },
  status: {
    mistakes: (count) => `Sai ${count}`,
    hints: (count) => `Gợi ý ${count}`,
    generating: 'Đang tạo bàn…',
    won: (time) => `Hoàn thành sau ${time}!`,
    dailySolved: (time) => `Đã giải bàn hằng ngày · tốt nhất ${time}`,
    dailyLabel: (date) => `Hằng ngày ${date}`,
    fallback: (difficulty) =>
      `Chưa tìm được bàn mức ${difficulty} kịp lúc; bàn này gần với mức đó.`,
  },
  actions: {
    notes: 'Ghi chú',
    erase: 'Xoá',
    redo: 'Làm lại',
    hint: 'Gợi ý',
    autoNotes: 'Điền ghi chú',
    checkMistakes: 'Kiểm tra lỗi',
    daily: 'Bàn hằng ngày',
    reveal: 'Điền giúp',
    dismiss: 'Đóng',
  },
  newGame: { difficulty: 'Mức độ', random: 'Bàn ngẫu nhiên' },
  stats: {
    title: 'Thống kê',
    wins: 'Ván đã giải',
    best: 'Thời gian tốt nhất',
    daily: 'Bàn hằng ngày',
    dailyHint: 'Ngày đã giải được tô xanh. Bấm vào một ngày để chơi bàn của ngày đó.',
    previousMonth: 'Tháng trước',
    nextMonth: 'Tháng sau',
    day: (date, time) => `${date}: ${time === null ? 'chưa giải' : `đã giải trong ${time}`}`,
  },
  board: {
    label: 'Bàn Sudoku',
    cell: (row, column, value, isGiven) =>
      `Hàng ${row}, cột ${column}, số ${value}${isGiven ? ', đề cho' : ''}`,
    emptyCell: (row, column, notes) =>
      `Hàng ${row}, cột ${column}, trống${notes.length ? `, ghi chú ${notes.join(' ')}` : ''}`,
    pad: 'Các chữ số',
    padDigit: (digit, left) => `${digit}, còn ${left}`,
  },
  units: {
    row: (index) => `hàng ${index}`,
    column: (index) => `cột ${index}`,
    box: (index) => `khối ${index}`,
  },
  techniques: {
    nakedSingle: 'Số duy nhất của ô',
    hiddenSingle: 'Số duy nhất trong vùng',
    nakedPair: 'Cặp trần',
    nakedTriple: 'Bộ ba trần',
    hiddenPair: 'Cặp ẩn',
    pointing: 'Chỉ hướng',
    claiming: 'Giành khối',
    xWing: 'X-Wing',
    yWing: 'Y-Wing',
  },
  hint: {
    title: 'Gợi ý',
    mistake: (cells) =>
      `Cần sửa lỗi trước: ${cells.join(', ')} đang chứa số không đúng với đáp án.`,
    reveal: (cell, digit) =>
      `Không có kỹ thuật nào áp dụng được, nên mình hé lộ đáp án: ${cell} là ${digit}.`,
    step: (index, technique, text) => `${index}. ${technique}: ${text}`,
  },
  explain: {
    nakedSingle: ({ cell, digit }) => `Ô ${cell} chỉ còn một khả năng là ${digit}.`,
    hiddenSingle: ({ cell, digit, unit }) =>
      `Trong ${unit}, số ${digit} chỉ có thể đặt ở ô ${cell}.`,
    nakedPair: ({ cells, digits, unit, removed }) =>
      `${cells.join(' và ')} chỉ có thể là ${digits.join(' hoặc ')}, nên hai số này thuộc về hai ô đó trong ${unit}. Loại bỏ ${removed}.`,
    nakedTriple: ({ cells, digits, unit, removed }) =>
      `${cells.join(', ')} chỉ chứa các số ${digits.join(', ')}, nên các số này thuộc về ba ô đó trong ${unit}. Loại bỏ ${removed}.`,
    hiddenPair: ({ cells, digits, unit, removed }) =>
      `Trong ${unit}, số ${digits.join(' và ')} chỉ vừa với ${cells.join(' và ')}, nên hai ô đó không thể chứa số khác. Loại bỏ ${removed}.`,
    pointing: ({ cells, digits, unit, removed }) =>
      `Trong ${unit}, số ${digits[0]} chỉ vừa với ${cells.join(', ')} nằm trên một đường, nên nó không thể xuất hiện ở chỗ khác của đường đó. Loại bỏ ${removed}.`,
    claiming: ({ cells, digits, unit, removed }) =>
      `Trong ${unit}, số ${digits[0]} chỉ vừa với ${cells.join(', ')} nằm trong một khối, nên nó không thể xuất hiện ở chỗ khác của khối đó. Loại bỏ ${removed}.`,
    xWing: ({ cells, digits, removed }) =>
      `Số ${digits[0]} chỉ vừa với bốn góc ${cells.join(', ')} của một hình chữ nhật, nên nó nằm ở hai góc đối nhau và không thể xuất hiện ở chỗ khác của các đường đó. Loại bỏ ${removed}.`,
    yWing: ({ cells, digits, removed }) =>
      `${cells[0]} (${digits[0]}/${digits[1]}) nhìn thấy ${cells[1]} (${digits[0]}/${digits[2]}) và ${cells[2]} (${digits[1]}/${digits[2]}): dù ô trục là số nào thì một trong hai ô kia cũng thành ${digits[2]}. Loại bỏ ${removed}.`,
  },
  instruction: {
    title: 'Cách chơi Sudoku',
    rules: [
      'Điền các số từ 1 đến 9 vào mọi hàng, mọi cột và mọi khối 3×3, mỗi số đúng một lần.',
      'Bàn nào cũng chỉ có đúng một đáp án, nên bạn không bao giờ phải đoán.',
      'Ghi chú bút chì giúp bạn ghi lại những số một ô còn có thể là.',
      'Gợi ý giải thích nước đi kế tiếp cùng kỹ thuật đằng sau nó.',
    ],
    controls: [
      'Bấm vào một ô rồi nhấn phím 1-9 hoặc nút số. Nhấn lại đúng số đó để xoá.',
      'Phím mũi tên để di chuyển, Backspace hoặc Delete để xoá, N bật ghi chú, H xin gợi ý.',
      'Ctrl/Cmd+Z đi lại và Ctrl/Cmd+Shift+Z làm lại.',
      'Bàn hằng ngày giống nhau cho mọi người trong cùng một ngày và mức độ khó.',
    ],
  },
};
