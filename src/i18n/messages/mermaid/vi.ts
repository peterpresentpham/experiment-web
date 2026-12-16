import type { TMermaidMessages } from './type';

export const mermaidVi: TMermaidMessages = {
  meta: {
    title: 'Vẽ biểu đồ Mermaid',
    description:
      'Vẽ biểu đồ Mermaid online bằng cách kéo thả hoặc viết code. Miễn phí, không cần tài khoản.',
  },
  title: 'Vẽ Mermaid',
  templates: {
    label: 'Tạo từ mẫu',
    names: {
      blank: 'Lưu đồ trống',
      flowchart: 'Lưu đồ (flowchart)',
      sequence: 'Tuần tự (sequence)',
      class: 'Lớp (class)',
      er: 'Quan hệ thực thể (ER)',
      state: 'Trạng thái (state)',
      gantt: 'Tiến độ (gantt)',
    },
    code: {
      blank: 'flowchart TD\n',
      flowchart: `flowchart TD
    start(["Bắt đầu"])
    check{"Đã đăng nhập?"}
    home["Hiện trang chính"]
    login["Hiện trang đăng nhập"]
    start --> check
    check -->|"Rồi"| home
    check -->|"Chưa"| login
    login --> check
`,
      sequence: `sequenceDiagram
    actor User as Người dùng
    participant App as Ứng dụng
    participant API
    User->>App: Mở trang
    App->>API: GET /profile
    API-->>App: 200 OK
    App-->>User: Hiện hồ sơ
`,
      class: `classDiagram
    class Animal {
        +String name
        +eat()
    }
    class Dog {
        +bark()
    }
    Animal <|-- Dog
`,
      er: `erDiagram
    CUSTOMER ||--o{ ORDER : "đặt"
    ORDER ||--|{ LINE_ITEM : "gồm"
    CUSTOMER {
        string id PK
        string name
    }
`,
      state: `stateDiagram-v2
    [*] --> Cho
    Cho --> Chay : bắt đầu
    Chay --> Cho : dừng
    Chay --> [*] : lỗi
`,
      gantt: `gantt
    title Kế hoạch phát hành
    dateFormat YYYY-MM-DD
    section Xây dựng
    Thiết kế   :done, design, 2026-01-05, 5d
    Lập trình  :active, dev, after design, 10d
    section Phát hành
    Kiểm thử   :test, after dev, 5d
    Phát hành  :milestone, after test, 0d
`,
    },
  },
  actions: {
    undo: 'Hoàn tác',
    redo: 'Làm lại',
    share: 'Chép link',
    downloadSvg: 'SVG',
    downloadPng: 'PNG',
  },
  share: {
    copied: 'Đã chép link',
    failed: 'Không chép được link',
    broken: 'Link chia sẻ này bị hỏng',
    opened: 'Đã mở biểu đồ từ link ở một tab mới',
    tabName: 'Từ link',
  },
  pages: {
    label: 'Các trang',
    name: (index) => `Trang ${index}`,
    add: 'Thêm trang',
    rename: 'Đổi tên trang',
    duplicate: 'Nhân đôi trang',
    copyName: (name) => `${name} (bản sao)`,
    close: (name) => `Xoá trang ${name}`,
    confirmTitle: (name) => `Xoá “${name}”?`,
    confirmText: 'Biểu đồ trong trang này sẽ mất và không hoàn tác được.',
    cancel: 'Huỷ',
    remove: 'Xoá trang',
    saveFile: 'Lưu file',
    openFile: 'Mở file',
    fileName: 'so-do',
    nothingFound: 'Không tìm thấy biểu đồ Mermaid nào trong file',
    opened: (count) => `Đã mở ${count} trang`,
    project: {
      open: 'Mở dự án',
      saveAs: 'Lưu thành…',
      saved: (name) => `Tự lưu vào ${name}`,
      saving: 'Đang lưu…',
      grant: (name) => `Cho phép lưu vào ${name}`,
      failed: 'Không ghi được vào file',
      replaceWork: 'Mở dự án sẽ thay các trang đang có và không hoàn tác được. Tiếp tục?',
      rewriteNote:
        'File này có nội dung ngoài các sơ đồ Mermaid. Khi tự lưu, file sẽ chỉ còn các sơ đồ. Tiếp tục?',
      fileType: 'File Markdown',
    },
  },
  exportFailed: 'Không xuất được biểu đồ',
  editor: {
    title: 'Code',
    label: 'Code Mermaid',
    copy: 'Chép code',
    copied: 'Đã chép code',
    valid: 'Code hợp lệ',
    invalid: (line) => (line ? `Lỗi ở dòng ${line}` : 'Code đang có lỗi'),
    checking: 'Đang vẽ…',
    resize: 'Đổi độ rộng cột code',
  },
  diagram: {
    title: 'Biểu đồ',
    loading: 'Đang vẽ',
    error: 'Code đang lỗi nên biểu đồ giữ nguyên bản đúng gần nhất.',
    zoomIn: 'Phóng to',
    zoomOut: 'Thu nhỏ',
    fit: 'Vừa khung',
    direction: 'Hướng',
    directions: {
      TB: 'Trên xuống',
      BT: 'Dưới lên',
      LR: 'Trái sang phải',
      RL: 'Phải sang trái',
    },
    empty: 'Kéo một hình từ cột bên trái vào đây, hoặc bấm vào hình.',
    hint: 'Kéo ô sang ô khác để nối, vào khung để chuyển · Kéo tên khung để dời khung · Bấm để sửa',
    codeOnly: 'Loại biểu đồ này sửa bằng code.',
    unsupported: (line, text) =>
      `Chỉ xem được: sửa trực tiếp sẽ làm mất nội dung ở dòng ${line} “${text}”. Bạn sửa bằng code nhé.`,
    connecting: 'Bấm vào ô muốn nối tới',
    cancel: 'Huỷ',
    drag: {
      link: (to) => `Nối tới “${to}”`,
      moveIn: (frame) => `Chuyển vào khung “${frame}”`,
      moveOut: 'Đưa ra ngoài khung',
      create: 'Tạo ô mới được nối',
      blocked: 'Mermaid không vẽ được kiểu này',
    },
  },
  palette: {
    label: 'Hình',
    add: (shape) => `Thêm ${shape}`,
    newNode: 'Bước mới',
    frame: 'Khung',
    newFrame: 'Khung mới',
    names: {
      rect: 'Bước',
      stadium: 'Bắt đầu',
      diamond: 'Điều kiện',
      cylinder: 'Dữ liệu',
      leanRight: 'Nhập/xuất',
      round: 'Bo góc',
      circle: 'Tròn',
      hexagon: 'Chuẩn bị',
      subroutine: 'Hàm con',
      doublecircle: 'Kết thúc',
      asymmetric: 'Cờ',
      leanLeft: 'Xuất',
      trapezoid: 'Thang',
      trapezoidAlt: 'Thang ngược',
    },
  },
  panel: {
    label: 'Chữ trong ô',
    edgeLabel: 'Chữ trên đường nối',
    frameTitle: 'Tên khung',
    color: 'Màu',
    noColor: 'Màu mặc định',
    colors: {
      blue: 'Xanh dương',
      green: 'Xanh lá',
      yellow: 'Vàng',
      orange: 'Cam',
      red: 'Đỏ',
      purple: 'Tím',
      gray: 'Xám',
    },
    frame: 'Khung chứa',
    noFrame: 'Không thuộc khung',
    direction: 'Hướng trong khung',
    autoDirection: 'Hướng tự động',
    addInside: 'Thêm ô vào khung',
    tip: 'Đầu nối',
    tips: { none: 'Không đầu', arrow: 'Mũi tên', circle: 'Chấm tròn', cross: 'Dấu X' },
    twoWay: 'Hai đầu',
    shorter: 'Ngắn lại',
    longer: 'Dài ra',
    removeFrame: 'Bỏ khung, giữ các ô',
    shape: 'Kiểu ô',
    addNext: 'Thêm ô tiếp',
    connect: 'Nối tới…',
    line: 'Nét',
    reverse: 'Đảo chiều',
    remove: 'Xoá',
    close: 'Đóng',
    shapes: {
      rect: 'Chữ nhật',
      round: 'Bo góc',
      stadium: 'Viên thuốc',
      subroutine: 'Chương trình con',
      cylinder: 'Cơ sở dữ liệu',
      circle: 'Tròn',
      doublecircle: 'Tròn kép',
      asymmetric: 'Cờ',
      diamond: 'Điều kiện',
      hexagon: 'Lục giác',
      leanRight: 'Bình hành',
      leanLeft: 'Bình hành ngược',
      trapezoid: 'Hình thang',
      trapezoidAlt: 'Hình thang ngược',
    },
    lines: { solid: 'Liền', dotted: 'Chấm', thick: 'Đậm', invisible: 'Ẩn' },
  },
};
