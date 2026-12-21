import type { TMermaidMessages } from './type';

export const mermaidVi: TMermaidMessages = {
  meta: {
    title: 'Vẽ biểu đồ Mermaid online miễn phí',
    description:
      'Vẽ biểu đồ Mermaid online: kéo thả trên hình hoặc viết code, nhiều trang, docs kèm sơ đồ, xuất SVG, PNG, Markdown và Word. Miễn phí, không cần tài khoản.',
  },
  title: 'Vẽ Mermaid',
  templates: {
    label: 'Tạo từ mẫu',
    names: {
      blank: 'Lưu đồ trống',
      blankSequence: 'Tuần tự trống',
      flowchart: 'Lưu đồ (flowchart)',
      sequence: 'Tuần tự (sequence)',
      class: 'Lớp (class)',
      er: 'Quan hệ thực thể (ER)',
      state: 'Trạng thái (state)',
      gantt: 'Tiến độ (gantt)',
    },
    code: {
      blank: 'flowchart TD\n',
      blankSequence: 'sequenceDiagram\n    autonumber\n',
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
    export: 'Xuất',
    formats: {
      svg: 'SVG (trang này)',
      png: 'PNG (trang này)',
      md: 'MD (tất cả các trang)',
      docx: 'DOCX (tất cả các trang, sơ đồ là ảnh)',
    },
    undo: 'Hoàn tác',
    redo: 'Làm lại',
    share: 'Chép link',
  },
  share: {
    copied: 'Đã chép link',
    failed: 'Không chép được link',
    broken: 'Link chia sẻ này bị hỏng',
    opened: 'Đã mở biểu đồ từ link ở một tab mới',
    tabName: 'Từ link',
  },
  shortcuts: {
    title: 'Phím tắt và thao tác',
    groups: [
      {
        title: 'Hình và khung',
        items: [
          ['Bấm', 'Chọn hình, khung hoặc đường nối'],
          ['Nhấp đúp chỗ trống', 'Thêm hình mới'],
          ['Nhấp đúp trong khung', 'Thêm hình vào khung'],
          ['Nhấp đúp hình / tên khung / đường nối', 'Sửa chữ ngay tại chỗ'],
          ['Kéo hình vào khung', 'Chuyển hình vào khung, thả chỗ nào trong khung cũng được'],
          ['Kéo hình lên hình bên cạnh', 'Đổi thứ tự: thả nửa trước hoặc nửa sau'],
          ['← → ↑ ↓', 'Đổi chỗ hình đang chọn với hình bên cạnh'],
          ['Kéo hình ra ngoài khung', 'Đưa hình ra khỏi khung'],
          ['Kéo chấm tròn ở cạnh hình', 'Nối tới hình hoặc khung khác'],
          ['Kéo chấm ra chỗ trống', 'Tạo hình mới đã nối sẵn'],
          ['Shift bấm', 'Chọn thêm hoặc bỏ chọn một hình, khung'],
          ['Shift kéo trên nền', 'Khoanh vùng để chọn nhiều hình'],
          [
            'Chọn nhiều hình → Tạo group',
            'Khung bao các hình. Hai group chung thành viên thì giao nhau',
          ],
          ['Kéo hình vào khung group', 'Thêm thành viên'],
          ['Kéo chấm tròn vào khung group', 'Nối hình tới cả group'],
          ['Bấm tên group', 'Đổi tên, đổi màu hoặc xoá group'],
          ['⌘ D / Ctrl D', 'Nhân đôi hình hoặc khung đang chọn'],
          ['Delete / Backspace', 'Xoá thứ đang chọn'],
          ['Esc', 'Bỏ chọn'],
          ['⌘ Z / Ctrl Z', 'Hoàn tác'],
          ['⌘ ⇧ Z / Ctrl Y', 'Làm lại'],
        ],
      },
      {
        title: 'Khi đang sửa chữ',
        items: [
          ['Enter / Esc', 'Xong'],
          ['Shift Enter', 'Xuống dòng'],
          ['⌘ B / ⌘ I', 'In đậm / in nghiêng chữ đang bôi đen'],
          ['⌘ ⇧ , / ⌘ ⇧ .', 'Chữ đang bôi đen nhỏ hơn / to hơn'],
        ],
      },
      {
        title: 'Di chuyển và thu phóng',
        items: [
          ['Kéo nền / lăn chuột', 'Di chuyển sơ đồ'],
          ['⌘ lăn / Ctrl lăn / chụm', 'Phóng to, thu nhỏ'],
          ['Bấm số %', 'Cho sơ đồ vừa khung nhìn'],
          ['⌘ F / Ctrl F', 'Tìm chữ trong sơ đồ'],
          ['Enter / Shift Enter', 'Tới kết quả sau / trước khi đang tìm'],
        ],
      },
      {
        title: 'Ô code',
        items: [
          ['Tab', 'Thụt dòng'],
          ['Esc', 'Rời ô code'],
        ],
      },
      {
        title: 'Các trang',
        items: [
          ['Nhấp đúp tên / F2', 'Đổi tên trang'],
          ['Kéo tab / Alt ← →', 'Đổi thứ tự trang'],
          ['⌘S / Ctrl+S', 'Lưu vào file'],
        ],
      },
    ],
  },
  pages: {
    tidying: 'Đang sắp gọn code…',
    drawing: (done, total) => `Đang vẽ sơ đồ ${done}/${total}…`,
    label: 'Các trang',
    name: (index) => `Trang ${index}`,
    add: 'Thêm trang',
    rename: 'Đổi tên trang',
    tabHint: 'Kéo để đổi thứ tự, nhấp đúp để đổi tên',
    duplicate: 'Nhân đôi trang',
    copyName: (name) => `${name} (bản sao)`,
    close: (name) => `Xoá trang ${name}`,
    confirmTitle: (name) => `Xoá “${name}”?`,
    confirmText: 'Biểu đồ và docs trong trang này sẽ mất và không hoàn tác được.',
    cancel: 'Huỷ',
    remove: 'Xoá trang',
    openFile: 'Mở file',
    fileName: 'so-do',
    nothingFound: 'Không tìm thấy biểu đồ Mermaid nào trong file',
    opened: (count) => `Đã mở ${count} trang`,
    project: {
      open: 'Mở dự án',
      saveAs: 'Lưu thành…',
      grant: (name) => `Bấm để nối lại ${name}`,
      retry: 'Lưu lại',
      reloaded: (name) => `Đã nạp bản mới hơn từ ${name}`,
      failed: 'Không ghi được vào file',
      rewriteNote:
        'App sẽ ghi file theo bố cục riêng: mỗi trang gồm tên, sơ đồ, rồi tới docs. Chữ nằm trên sơ đồ sẽ chuyển xuống dưới sơ đồ. Tiếp tục?',
      conflict: {
        status: 'File đã bị sửa ở nơi khác',
        title: (name) => `“${name}” đã bị sửa bên ngoài app`,
        text: 'Tự lưu đang tạm dừng để không ghi đè. Bạn muốn giữ bản nào?',
        useFile: 'Dùng bản trong file',
        useEditor: 'Dùng bản trong app',
        later: 'Để sau',
      },
      fileType: 'File Markdown',
    },
    save: {
      unsaved: 'Chưa lưu vào file',
      changed: (name) => `Chưa lưu vào ${name}`,
      opened: (name) => `${name}: chưa sửa gì`,
      downloaded: (name) => `Đã tải về ${name}`,
      saving: 'Đang lưu…',
      saved: (name) => `Đã lưu vào ${name}`,
      failed: (name) => `Không lưu được vào ${name}`,
      detached: (name) => `Chưa nối với ${name}`,
      download: 'Tải file về',
    },
    replace: {
      title: 'Các trang đang có chưa lưu vào file',
      text: 'Thay bằng file vừa chọn thì phần chưa lưu sẽ mất và không hoàn tác được.',
      add: 'Thêm vào cuối',
      confirm: 'Thay các trang',
    },
    noAutosave: {
      label: 'Không tự lưu',
      title: 'Trình duyệt này không tự lưu vào file',
      text: 'App chỉ đọc được nội dung file bạn mở, không ghi ngược lại được. Sửa xong, bấm “Tải file về” (⌘S / Ctrl+S) rồi thay file cũ bằng file vừa tải.',
      other:
        'Để sửa đến đâu file được lưu đến đó, hãy mở trang này bằng Chrome hoặc Edge trên máy tính.',
      brave: 'Brave có thể tự lưu, nhưng đang tắt sẵn chức năng này. Cách bật:',
      braveSteps: [
        'Bấm “Tải file về” để giữ lại phần đang làm.',
        'Dán địa chỉ bên dưới vào thanh địa chỉ, chọn Enabled rồi bấm Relaunch.',
        'Quay lại đây, bấm “Mở dự án” và chọn file đó.',
      ],
      copyAddress: 'Chép địa chỉ',
      copied: 'Đã chép địa chỉ',
      close: 'Đóng',
    },
  },
  exportFailed: 'Không xuất được biểu đồ',
  sidePanel: { label: 'Nội dung khung bên', code: 'Code', docs: 'Docs' },
  docs: {
    editor: 'Docs của trang',
    placeholder: 'Viết docs cho sơ đồ này…',
    loading: 'Đang mở docs…',
    toolbar: 'Định dạng',
    style: 'Kiểu chữ',
    text: 'Văn bản',
    heading: (level) => `Tiêu đề ${level}`,
    bold: 'In đậm (⌘B)',
    italic: 'In nghiêng (⌘I)',
    strike: 'Gạch ngang',
    code: 'Code trong dòng',
    bullet: 'Danh sách',
    ordered: 'Danh sách đánh số',
    task: 'Việc cần làm',
    quote: 'Trích dẫn',
    codeBlock: 'Khối code',
    link: 'Link',
    linkAddress: 'Địa chỉ link',
    linkApply: 'Áp dụng',
    linkRemove: 'Bỏ link',
    linkOpen: 'Mở link',
    table: 'Chèn bảng',
    addRow: 'Thêm hàng',
    addColumn: 'Thêm cột',
    removeRow: 'Xoá hàng',
    removeColumn: 'Xoá cột',
    removeTable: 'Xoá bảng',
    raw: 'Docs này có phần khung soạn thảo không hiện được (như ảnh, HTML hoặc chú thích cuối trang), nên sửa ở dạng Markdown để không mất nội dung.',
  },
  editor: {
    label: 'Code Mermaid',
    copy: 'Chép code',
    copied: 'Đã chép code',
    valid: 'Code hợp lệ',
    invalid: (line) => (line ? `Lỗi ở dòng ${line}` : 'Code đang có lỗi'),
    checking: 'Đang vẽ…',
    resize: 'Đổi độ rộng cột code',
  },
  diagram: {
    newGroup: (index) => `Group ${index}`,
    groupAreas: {
      label: 'Khung group',
      hint: 'Vẽ group thành khung bao các thành viên. Tắt để xem đúng như code: group là ô, nối tới thành viên bằng nét chấm',
    },
    nudge: {
      label: 'Đổi vị trí',
      left: 'Sang trái',
      right: 'Sang phải',
      up: 'Lên trên',
      down: 'Xuống dưới',
      none: 'Phía đó không có hình nào cùng hàng để đổi chỗ',
      mixed: 'Chỉ đổi chỗ được các hình nằm chung một khung. Muốn dời khác thì kéo.',
    },
    title: 'Biểu đồ',
    loading: 'Đang vẽ',
    error: 'Code đang lỗi nên biểu đồ giữ nguyên bản đúng gần nhất.',
    search: {
      open: 'Tìm trong sơ đồ',
      placeholder: 'Tìm trong sơ đồ…',
      none: 'Không thấy',
      next: 'Kết quả sau (Enter)',
      previous: 'Kết quả trước (Shift Enter)',
      close: 'Đóng tìm kiếm (Esc)',
    },
    zoom: 'Thu phóng',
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
    hint: 'Kéo ô vào khung để chuyển · Kéo chấm tròn ở cạnh ô để nối · Kéo tên khung để dời khung',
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
      linked: 'Hai hình nối nhau nên thứ tự theo mũi tên',
      before: (name) => `Xếp trước “${name}”`,
      after: (name) => `Xếp sau “${name}”`,
      join: (group) => `Cho vào “${group}”`,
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
    transparent: 'Trong suốt',
    groupMany: 'Tạo group',
    member: 'thành viên',
    joinGroup: (name) => `Cho vào “${name}”`,
    leaveGroup: (name) => `Bỏ khỏi “${name}”`,
    frameMany: 'Gom vào khung mới',
    border: 'Viền',
    borders: { solid: 'Viền liền', dashed: 'Viền đứt', dotted: 'Viền chấm' },
    editText: 'Sửa chữ',
    bold: 'In đậm (⌘B)',
    italic: 'In nghiêng (⌘I)',
    smaller: 'Chữ nhỏ hơn (⌘⇧,)',
    larger: 'Chữ to hơn (⌘⇧.)',
    selectedCount: (count) => `Đang chọn ${count}`,
    duplicateMany: 'Nhân đôi',
    removeMany: 'Xoá các mục đang chọn',
    arrangements: { row: 'Hàng ngang', column: 'Hàng dọc' },
    arrangeBlocked: 'Khung có hình nối ra ngoài nên Mermaid tự xếp. Bỏ đường nối đó thì chọn được.',
    duplicate: 'Nhân đôi (⌘D / Ctrl+D)',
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
  sequence: {
    palette: 'Thêm cột',
    kinds: { participant: 'Hệ thống', actor: 'Người' },
    add: (name) => `Thêm cột ${name.toLowerCase()} (bấm hoặc kéo vào sơ đồ)`,
    newColumn: { participant: 'Hệ thống', actor: 'Người dùng' },
    autonumber: 'Đánh số',
    autonumberHint: 'Tự đánh số các bước 1, 2, 3…',
    hint: 'Kéo từ đường dọc của một cột sang cột khác để thêm bước · Kéo tên cột để đổi chỗ · Kéo bước lên xuống để đổi thứ tự · Nhấp đúp để sửa chữ',
    empty: 'Bấm "Hệ thống" hoặc "Người" bên trái để thêm cột đầu tiên',
    newStep: 'Bước mới',
    replyText: 'Kết quả',
    newNote: 'Ghi chú',
    newSection: 'Trường hợp khác',
    columnName: 'Tên cột',
    kind: 'Loại cột',
    moveLeft: 'Dời cột sang trái',
    moveRight: 'Dời cột sang phải',
    connect: 'Thêm bước tới…',
    connecting: 'Bấm vào cột nhận bước này',
    removeColumn: 'Xoá cột và các bước của nó',
    stepText: 'Chữ của bước',
    arrow: 'Kiểu mũi tên',
    arrows: {
      '->>': 'Gọi →',
      '-->>': 'Trả về ⇢',
      '->': 'Đường liền, không đầu',
      '-->': 'Đường đứt, không đầu',
      '-x': 'Lỗi ✕',
      '--x': 'Lỗi, nét đứt ✕',
      '-)': 'Bất đồng bộ',
      '--)': 'Bất đồng bộ, nét đứt',
      '<<->>': 'Hai chiều',
      '<<-->>': 'Hai chiều, nét đứt',
    },
    reverse: 'Đảo chiều',
    up: 'Lên trên (↑)',
    down: 'Xuống dưới (↓)',
    reply: 'Trả lời',
    note: 'Ghi chú',
    wrap: 'Bọc vào khối',
    blocks: {
      loop: 'Lặp (loop)',
      alt: 'Rẽ nhánh (alt)',
      opt: 'Tuỳ chọn (opt)',
      par: 'Song song (par)',
      critical: 'Quan trọng (critical)',
      break: 'Dừng (break)',
      rect: 'Tô nền (rect)',
    },
    blockKind: 'Loại khối',
    blockText: 'Điều kiện hoặc tên khối',
    addSection: 'Thêm nhánh',
    sectionText: 'Điều kiện của nhánh',
    noteText: 'Chữ ghi chú',
    remove: 'Xoá (Delete)',
    removeBlock: 'Bỏ khối, giữ các bước',
    close: 'Đóng (Esc)',
    unsupported: (line, text) =>
      `Dòng ${line} (${text}) chưa sửa được bằng giao diện, nên sơ đồ này sửa bằng code.`,
  },
};
