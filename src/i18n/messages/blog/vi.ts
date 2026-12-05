import type { TBlogMessages } from './type';

export const blogVi: TBlogMessages = {
  meta: {
    title: 'Blog',
    description:
      'Ghi chép về chứng minh không tiết lộ tri thức, account abstraction, thư viện định dạng số và cách giải Rubik.',
  },
  title: 'Blog',
  intro: 'Các bài viết dài và tài liệu thư viện, chuyển về từ blog cũ của tôi.',
  home: 'Trang chủ',
  topics: {
    thesis: {
      title: 'Luận văn thạc sĩ',
      description:
        'Ví account abstraction có khôi phục xã hội dựa trên chứng minh không tiết lộ tri thức, trình bày dạng sách web (tiếng Anh).',
    },
    formatNumber: {
      title: 'Format number',
      description: 'Tài liệu cho @peter-present/format-number, thư viện định dạng số.',
    },
    rubik: {
      title: 'Rubik 3x3',
      description:
        'Học giải Rubik 3x3 theo 3 cấp độ: người mới, trung cấp, chuyên nghiệp. Đủ 57 OLL, 21 PLL, 41 F2L, có hình minh hoạ.',
    },
    chess: {
      title: 'Cờ vua',
      description:
        'Học cờ vua từ con số 0: luật chơi, cách đi từng quân, khai cuộc, chiến thuật và tàn cuộc, với bàn cờ 3D chạy từng ví dụ.',
    },
    caro: {
      title: 'Cờ caro',
      description:
        'Học chơi caro theo luật chặn hai đầu: các thế cờ, đòn đôi, chuỗi bốn (VCF), và những gì engine cấp Địa ngục cho thấy về khai cuộc.',
    },
  },
  thesis: {
    metaTitle: 'Account Abstraction Wallet with Social Recovery based on Zero-Knowledge Proof',
    metaDescription:
      'Luận văn thạc sĩ về ví account abstraction có khôi phục xã hội dựa trên chứng minh không tiết lộ tri thức.',
    breadcrumb: 'Luận văn thạc sĩ',
    loading: 'Đang tải luận văn...',
  },
  formatNumber: {
    title: 'Format number',
    docs: 'Tài liệu',
    pages: {
      'getting-started': 'Bắt đầu',
      round: 'Round',
      compact: 'Compact',
      io: 'IO',
      notation: 'Notation',
      format: 'Format',
      types: 'Kiểu dữ liệu',
    },
  },
  chess: {
    title: 'Cờ vua',
    description:
      'Hướng dẫn học cờ vua theo cấp độ: luật chơi, cách đi từng quân, rồi khai cuộc, chiến thuật và tàn cuộc, với bàn cờ 3D.',
  },
  caro: {
    title: 'Học chơi cờ caro',
    description:
      'Hướng dẫn chơi caro theo cấp độ với luật chặn hai đầu: các thế cờ, phòng thủ, đòn đôi, VCF, và khai cuộc từ engine cấp Địa ngục.',
  },
  rubik: {
    title: 'Rubik 3x3',
    description:
      'Hướng dẫn giải Rubik 3x3 theo cấp độ: người mới, trung cấp, chuyên nghiệp. Đủ OLL, PLL, F2L, có hình minh hoạ.',
    algorithmsTitle: 'Rubik 3x3 | Tra cứu công thức',
    algorithmsDescription:
      'Tìm mọi ca OLL, PLL và F2L của Rubik 3x3 theo tên, số hoặc các nước, kèm hình và công thức.',
    algorithmsBreadcrumb: 'Tra cứu công thức',
    player: {
      show: 'Xem 3D',
      hide: 'Ẩn 3D',
      loading: 'Đang tải khối 3D...',
      error: 'Không tải được khối 3D.',
      play: 'Phát',
      pause: 'Tạm dừng',
      replay: 'Phát lại',
      toStart: 'Về đầu',
      toEnd: 'Đến cuối',
      stepBack: 'Nước trước',
      stepForward: 'Nước sau',
      progress: 'Tiến độ',
      speed: 'Tốc độ',
      moves: 'Các nước',
    },
  },
};
