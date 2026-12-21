import type { TCommonMessages } from './type';

export const commonVi: TCommonMessages = {
  site: {
    title: 'Experiment Web: trò chơi, công cụ và hướng dẫn miễn phí',
    description:
      'Chơi caro với máy, Sudoku, Pikachu, rắn săn mồi, xếp gạch; vẽ biểu đồ Mermaid; mô phỏng lập lịch CPU; học giải Rubik, cờ vua, caro. Miễn phí.',
  },
  nav: {
    caro: {
      title: 'Caro',
      description:
        'Cờ caro năm quân liên tiếp, chơi offline, online (ngang hàng) và chế độ bịt mắt.',
      tag: 'Trò chơi',
    },
    pikachu: {
      title: 'Pikachu',
      description: 'Nối các cặp hình giống nhau trên bàn cờ thay đổi sau mỗi lần ăn cặp.',
      tag: 'Trò chơi',
    },
    sudoku: {
      title: 'Sudoku',
      description:
        'Trò giải đố số kinh điển với bốn mức độ khó, bàn hằng ngày và gợi ý có giải thích.',
      tag: 'Trò chơi',
    },
    snake: {
      title: 'Rắn săn mồi',
      description: 'Điều khiển chú rắn đi ăn mồi, có ba tốc độ và chế độ đi xuyên tường.',
      tag: 'Trò chơi',
    },
    blocks: {
      title: 'Xếp gạch',
      description: 'Xếp các khối gạch đang rơi để xoá hàng trước khi chúng chạm đỉnh.',
      tag: 'Trò chơi',
    },
    blog: {
      title: 'Blog',
      description:
        'Luận văn thạc sĩ về ví account abstraction và chứng minh ZK, kèm tài liệu thư viện.',
      tag: 'Bài viết',
    },
    process: {
      title: 'Tiến trình',
      description: 'Xem hệ điều hành lập lịch các tiến trình trên nhiều nhân CPU.',
      tag: 'Mô phỏng',
    },
    mermaid: {
      title: 'Mermaid',
      description: 'Vẽ biểu đồ Mermaid bằng kéo thả hoặc code, không cần đăng nhập.',
      tag: 'Công cụ',
    },
  },
  header: {
    homeLabel: 'Trang chủ Experiment Web',
    mainNav: 'Điều hướng chính',
    mobileNav: 'Điều hướng trên di động',
    openMenu: 'Mở menu',
    menu: 'Menu',
    menuDescription: 'Chuyển giữa các thử nghiệm',
    home: 'Trang chủ',
  },
  home: {
    intro:
      'Sân chơi gồm những thử nghiệm web nhỏ: trò chơi để chơi với máy hoặc bạn bè, công cụ vẽ biểu đồ Mermaid, bộ lập lịch của hệ điều hành để quan sát, và các bài hướng dẫn.',
    source: 'Mã nguồn trên GitHub',
    portfolio: 'Portfolio',
    experiments: 'Các thử nghiệm',
  },
  notFound: {
    title: 'Không tìm thấy trang',
    description: 'Trang bạn đang tìm không tồn tại.',
    back: 'Về trang chủ',
  },
  error: {
    title: 'Đã có lỗi xảy ra',
    description: 'Có lỗi không mong muốn. Vui lòng thử lại.',
    retry: 'Thử lại',
  },
  loading: 'Đang tải',
  settings: {
    open: 'Mở cài đặt',
    title: 'Cài đặt',
    language: 'Ngôn ngữ',
    theme: 'Giao diện',
    themes: { system: 'Theo hệ thống', light: 'Sáng', dark: 'Tối' },
    toggleTheme: 'Chuyển chế độ sáng/tối',
    sound: 'Hiệu ứng âm thanh và nhạc nền',
    mute: 'Tắt tiếng',
    unmute: 'Bật tiếng',
    backgroundMute: 'Tắt nhạc nền',
    backgroundUnmute: 'Bật nhạc nền',
    effectsVolume: 'Âm lượng hiệu ứng',
    musicVolume: 'Âm lượng nhạc nền',
    preview: 'Nghe thử',
    samples: {
      click: 'Nút bấm',
      select: 'Chọn hình',
      deselect: 'Bỏ chọn',
      match: 'Ghép đúng',
      hint: 'Gợi ý',
      shuffle: 'Bàn mới',
      place: 'Quân của bạn',
      placeOpponent: 'Quân đối thủ',
      undo: 'Đi lại',
      error: 'Không hợp lệ',
      round: 'Qua màn',
      win: 'Thắng',
      lose: 'Thua',
      draw: 'Hoà',
      noMove: 'Hết nước',
    },
  },
  actions: {
    save: 'Lưu',
    cancel: 'Huỷ',
    newGame: 'Ván mới',
    undo: 'Đi lại',
    config: 'Cài đặt',
    instructions: 'Hướng dẫn',
    copy: 'Sao chép',
    copied: 'Đã sao chép',
  },
  languageNames: { en: 'English', vi: 'Tiếng Việt' },
  ui: {
    close: 'Đóng',
    breadcrumb: 'Đường dẫn trang',
    pagination: 'Phân trang',
    previous: 'Trước',
    next: 'Sau',
    previousPage: 'Trang trước',
    nextPage: 'Trang sau',
    morePages: 'Các trang khác',
  },
};
