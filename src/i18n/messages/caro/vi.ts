import type { TCaroMessages } from './en';

export const caroVi: TCaroMessages = {
  meta: {
    title: 'Chơi cờ caro online với máy và bạn bè',
    description:
      'Chơi caro (năm quân liên tiếp) miễn phí trên trình duyệt: đấu với máy từ Dễ đến Địa ngục, chơi online với bạn bè, luật chặn hai đầu và chế độ bịt mắt.',
  },
  title: 'Caro',
  status: {
    turn: (player: number) => `Lượt người chơi ${player}`,
    win: (player: number) => `Người chơi ${player} thắng`,
    draw: 'Hoà',
    yourTurn: 'Lượt của bạn',
    opponentTurn: 'Lượt đối thủ',
    youWin: 'Bạn thắng',
    opponentWins: 'Đối thủ thắng',
    machineThinking: 'Máy đang nghĩ…',
    machineWins: 'Máy thắng',
    machineBroken: 'Máy không đi được nước tiếp theo. Hãy tải lại trang để chơi tiếp.',
    reload: 'Tải lại',
    // Shown next to the side's piece in the header; the full sentences above are announced.
    short: {
      you: 'Bạn',
      opponent: 'Đối thủ',
      machine: 'Máy nghĩ…',
      player: (player: number) => `Người ${player}`,
    },
  },
  blindErrors: (player: number) => `Lỗi của người chơi ${player}`,
  mode: {
    machine: 'Đấu với máy',
    offline: 'Hai người',
    online: 'Online',
    notConnected: 'Chưa kết nối',
    label: 'Chế độ',
    changeAction: 'Đổi',
    change: (summary: string) => `Cài đặt ván: ${summary}. Đổi cài đặt`,
    rules: { blockOpponent: 'Chặn hai đầu', 'non-blockOpponent': 'Tự do' },
  },
  cell: (row: number, column: number, piece?: string) =>
    `Hàng ${row}, cột ${column}${piece ? `: ${piece}` : ''}`,
  config: {
    title: 'Cài đặt Caro',
    playMode: 'Chế độ chơi',
    offline: 'Offline',
    online: 'Online',
    machine: 'Với máy',
    onlineHint: {
      before: 'Khi bật chế độ online, biểu tượng kết nối',
      middle: '(ngay cạnh biểu tượng cài đặt',
      after:
        ') sẽ hiện ra. Làm theo hướng dẫn ở đó để kết nối với bạn bè. Bấm nút lưu để xác nhận thay đổi.',
    },
    gameType: 'Kiểu chơi',
    normal: 'Thường',
    blind: 'Bịt mắt',
    override: 'Đánh đè',
    maxErrors: 'Số lỗi tối đa',
    maxErrorsHint: 'Số lần đánh sai tối đa của mỗi người chơi ở chế độ bịt mắt',
    winType: 'Luật thắng',
    blockByOpponent: 'Bị chặn hai đầu thì không thắng',
    notBlockByOpponent: 'Không tính chặn hai đầu',
    pieces: 'Quân cờ',
    pieceStyles: {
      classic: 'X và O cổ điển',
      lines: 'X và O nét mảnh',
      stones: 'Quân tròn',
      sky: 'Mặt trời và mặt trăng',
      elements: 'Lửa và nước',
      pets: 'Mèo và chó',
      hearts: 'Tim và sao',
    },
    board: 'Bàn cờ',
    machineLevel: 'Mức độ của máy',
    levels: { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó', hell: 'Địa ngục' },
    hellHint: {
      engine:
        'Mức mạnh nhất: engine caro chuẩn giải đấu chạy ngay trên trình duyệt, nhớ cả những nước từng khiến nó thua.',
      missing:
        'Engine không khởi động được trên trình duyệt này nên tạm thời mức này chơi như mức Khó.',
      report: 'Các ván ở mức này được lưu ẩn danh (chỉ các nước đi) để máy chơi mạnh hơn.',
    },
    engines: {
      loading: 'Đang tải engine…',
      loadingRapfi: 'Đang tải Rapfi…',
      rapfi: 'Rapfi',
      tengen: 'Tengen',
      none: 'Không có engine',
      detail: {
        loading: 'Đang tải engine.',
        loadingRapfi: 'Tengen chơi tạm cho đến khi Rapfi (engine mạnh hơn) tải xong.',
        rapfi: 'Máy đang chơi bằng Rapfi, engine mạnh nhất.',
        tengen: 'Rapfi không chạy được trên trình duyệt này nên máy chơi bằng Tengen.',
        none: 'Không engine nào chạy được trên trình duyệt này nên mức này chơi như mức Khó.',
      },
    },
    firstMove: 'Đi trước',
    firstMoveYou: 'Bạn',
    firstMoveMachine: 'Máy',
    memory: 'Trí nhớ của máy',
    memoryCount: (count: number) =>
      count == 0
        ? 'Chưa có bài học nào: máy học từ các ván thua và cả những ván suýt thua, rồi dùng bài học ở cấp Khó và Địa ngục.'
        : `Đã rút kinh nghiệm từ các ván thua và suýt thua: ${count} thế cờ máy sẽ đánh khác đi.`,
    memoryLearning: 'Đang phân tích ván vừa rồi…',
    clearMemory: 'Xoá trí nhớ',
  },
  learning: {
    cleared: 'Máy đã quên toàn bộ những gì đã học.',
  },
  connection: {
    trigger: 'Kết nối',
    title: 'Kết nối ngang hàng',
    host: 'Chủ phòng',
    guest: 'Khách',
    disconnect: 'Ngắt kết nối',
    roleLabel: { host: 'chủ phòng', guest: 'khách' },
    youAre: 'Bạn là',
    youConnected: 'Bạn đã kết nối với vai trò',
    youConnecting: 'Bạn đang kết nối với vai trò',
    roomCode: 'Mã phòng',
    creatingRoom: 'Đang tạo phòng...',
    connect: 'Kết nối',
    copyInvite: 'Chép link mời',
    inviteCopied: 'Đã chép link mời',
    invite: {
      title: 'Lời mời chơi caro',
      text: (code: string) =>
        `Vào phòng ${code} để chơi online? Ván đang chơi trên máy này sẽ được thay bằng ván mới.`,
      join: 'Vào chơi',
      waiting: 'Đang vào phòng…',
    },
    join: 'Vào phòng',
    notReady: 'Máy chủ kết nối chưa sẵn sàng, vui lòng thử lại',
    friendJoined: 'Bạn của bạn đã vào phòng',
    friendLeft: 'Bạn của bạn đã rời phòng',
    roomErrors: {
      'Room not found or expired': 'Không tìm thấy phòng hoặc phòng đã hết hạn',
      'Room is already full': 'Phòng đã đủ người',
    },
    greeting: 'Xin chào',
    newMessage: 'Có tin nhắn mới!',
    syncBoard: (size: number) => `Kích thước bàn cờ: ${size}x${size}`,
    syncGameType: (gameType: string, isOverride: boolean) =>
      `Kiểu chơi: ${gameType}, ${isOverride ? 'có' : 'không'} đánh đè`,
    opponentUndo: 'Đối thủ đã đi lại',
    decodeError: 'Không đọc được tin nhắn từ đối thủ',
    closed: 'Đã đóng kết nối',
  },
  messenger: {
    trigger: 'Tin nhắn',
    title: 'Tin nhắn',
    you: 'bạn',
    friend: 'đối thủ',
    placeholder: 'Nhập tin nhắn',
    send: 'Gửi tin nhắn',
  },
  replay: {
    title: 'Xem lại ván',
    open: 'Xem lại ván',
    first: 'Về nước đầu',
    previous: 'Nước trước',
    next: 'Nước sau',
    last: 'Đến nước cuối',
    close: 'Đóng xem lại',
    move: (count: number, total: number) => `Nước ${count} trên ${total}`,
  },
  instruction: {
    title: 'Hướng dẫn chơi Caro',
    howToPlay: '1. Cách chơi',
    howToPlayText:
      'Mục tiêu là xếp được năm quân cùng màu liên tiếp theo hàng dọc, hàng ngang hoặc đường chéo. Người chơi 1 đi trước. Từ ván thứ hai, người thắng ván trước sẽ đi trước.',
    setting: '2. Cài đặt',
    settingBefore: 'Bấm vào biểu tượng',
    settingAfter:
      'để mở hộp cài đặt, nơi bạn có thể thay đổi cách bàn cờ hoạt động. Khi bấm lưu, thay đổi được áp dụng và một ván mới bắt đầu.',
    playMode: '3. Chế độ chơi',
    playModeIntro: 'Trò chơi có ba chế độ:',
    modes: { offline: 'offline', online: 'online', machine: 'chơi với máy' },
    and: 'và',
    playModeText:
      'Ở chế độ offline, bạn và bạn bè chơi chung trên một thiết bị. Ở chế độ chơi với máy, bạn đấu với máy tính, chạy hoàn toàn trong trình duyệt. Chọn mức độ của máy (dễ, trung bình hoặc khó) và ai đi trước trong hộp cài đặt; chế độ đánh đè không dùng được khi chơi với máy.',
    onlineBefore: 'Ở chế độ online, bạn và bạn bè kết nối trực tiếp với nhau (',
    onlineAfter:
      '). Một người làm chủ phòng, người còn lại là khách. Chủ phòng tạo kết nối và nhận một mã phòng ngắn; khách nhập mã đó để vào phòng. Ứng dụng tự trao đổi thông tin kết nối ở phía sau, nên bạn chỉ cần gửi mã phòng cho bạn bè (qua bất kỳ ứng dụng nhắn tin nào). Khi đã kết nối, hai bạn có thể bắt đầu chơi và nhắn tin cho nhau.',
    online: '4. Chế độ online',
    onlineText:
      'Chủ phòng là người chơi 1, được quyền chỉnh cài đặt và đi trước. Khi kết nối thành công, cài đặt được đồng bộ sang khách. Sau ván đầu tiên, quyền chỉnh cài đặt và đi trước thuộc về người thắng.',
    gameType: '5. Kiểu chơi',
    gameTypeIntro: 'Trò chơi có hai kiểu:',
    types: { normal: 'thường', blind: 'bịt mắt' },
    normalText:
      'Kiểu thường là caro truyền thống: hai người lần lượt đánh cho đến khi có người thắng.',
    blindText:
      'Ở kiểu bịt mắt, bàn cờ chỉ hiện nước đi mới nhất, các nước khác bị ẩn và người chơi phải dựa vào trí nhớ. Nếu một người đánh sai quá số lần quy định (đánh vào ô đã có quân), ván đấu kết thúc và người còn lại thắng.',
    overrideText: 'Bạn có thể bật chế độ đánh đè. Khi đó, bạn được đánh vào ô đối thủ đã đánh.',
  },
};
