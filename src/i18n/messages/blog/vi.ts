import type { TBlogMessages } from './type';

export const blogVi: TBlogMessages = {
  meta: {
    title: 'Blog: Rubik, cờ vua, caro và lập trình',
    description:
      'Hướng dẫn Rubik 3x3, cờ vua và caro theo cấp độ, tài liệu thư viện định dạng số và luận văn về ví account abstraction dùng chứng minh không tiết lộ tri thức.',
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
    contents: 'Mục lục',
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
    descriptions: {
      'getting-started':
        'Cài đặt @peter-present/format-number, thư viện JavaScript và TypeScript không phụ thuộc gói nào, định dạng số ở mọi độ lớn bằng phép tính trên chuỗi.',
      round:
        'round() trong @peter-present/format-number: làm tròn số, chuỗi hoặc bigint tới số chữ số thập phân mong muốn, theo kiểu half, up, down, truncate hoặc banker.',
      compact:
        'compact() trong @peter-present/format-number: rút gọn số lớn thành chuỗi dễ đọc như 1.2K, 3.4M hay 5B, có làm tròn.',
      io: 'parseNum() và các hàm bỏ số 0 của @peter-present/format-number: đọc tiền tệ, dấu phẩy, dấu gạch dưới và ký hiệu khoa học thành chuỗi số thập phân.',
      notation:
        'Ký hiệu khoa học (1.23e+5) và chỉ số dưới (0.0₄123) trong @peter-present/format-number, cho số rất lớn và rất nhỏ.',
      format:
        'FN(), API nối chuỗi của @peter-present/format-number: làm tròn, rút gọn, thêm tiền tố, hậu tố và chọn ký hiệu trong một chuỗi lệnh dễ đọc.',
      types:
        'Các kiểu TypeScript của @peter-present/format-number: NumberType, RoundingMode, cấu hình làm tròn, cấu hình định dạng và giao diện FN.',
    },
  },
  chess: {
    title: 'Cờ vua',
    metaTitle: 'Học cờ vua: luật, khai cuộc, chiến thuật',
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
    metaTitle: 'Cách giải Rubik 3x3 từ cơ bản đến nâng cao',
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
