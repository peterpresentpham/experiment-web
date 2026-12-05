import type { TCaroGuideMessages } from './type';

export const caroGuideVi: TCaroGuideMessages = {
  title: 'Học chơi cờ caro',
  intro:
    'Caro là trò chơi của hai người với một mục tiêu: có năm quân của mình thẳng hàng. Luật chỉ cần một câu, nhưng cách chơi rất sâu, và có một luật làm thay đổi tất cả: năm quân bị chặn cả hai đầu thì không thắng. Bài này đi từ luật chơi đến các thế cờ ai cũng phải nhận ra, rồi các đòn quyết định ván cờ, và kết thúc bằng những gì cấp Địa ngục (một engine rất mạnh) của trang này cho thấy về khai cuộc và về việc ai sẽ thắng.',
  levels: {
    beginner: { label: '1. Người mới', hint: 'Luật · chặn hai đầu · các thế · phòng thủ' },
    intermediate: { label: '2. Trung cấp', hint: 'Bốn mở giả · đòn đôi · chuỗi bốn (VCF)' },
    advanced: { label: '3. Từ cấp Địa ngục', hint: 'Đi trước · khai cuộc · cách thắng máy' },
  },
  howTo:
    'Cách xem bàn cờ: X luôn đi trước. Bấm các nút để xem từng nước; nước vừa đi được tô nền và mỗi quân đã đi có số thứ tự nước. Ô có vòng là điểm bài viết nhắc tới, năm quân thắng được tô sáng. Ô được gọi theo chữ cột và số hàng, ví dụ h8.',
  board: {
    play: 'Phát',
    pause: 'Tạm dừng',
    replay: 'Phát lại',
    toStart: 'Về đầu',
    toEnd: 'Đến cuối',
    stepBack: 'Nước trước',
    stepForward: 'Nước sau',
    position: (move, total) => `Nước ${move}/${total}`,
    start: 'Thế ban đầu',
    x: 'X',
    o: 'O',
    cell: (name, stone, move) => `${name}: ${stone || 'trống'}${move ? `, nước ${move}` : ''}`,
  },
  sections: {
    board: {
      title: 'Bàn cờ và cách thắng',
      body: [
        'Hai người lần lượt đánh dấu của mình, X hoặc O, vào một ô trống. X luôn đi trước. Không được bỏ lượt, và quân đã đặt thì không di chuyển hay bị bỏ đi.',
        'Ai có trước năm quân liền nhau trên một đường thẳng thì thắng: hàng ngang, hàng dọc hoặc một trong hai đường chéo. Trên trang này bàn cờ là 15×15 hoặc 20×20 (mặc định 20×20), đủ rộng để mép bàn ít khi quan trọng.',
      ],
      bullets: [
        'Sáu quân trở lên liền nhau cũng tính thắng. Một số biến thể (gomoku, renju) không công nhận, caro Việt Nam thì có.',
        'Kín bàn mà không ai có năm thì hoà, nhưng trên bàn lớn gần như không bao giờ xảy ra.',
      ],
    },
    blockRule: {
      title: 'Luật chặn hai đầu',
      body: [
        'Caro ở Việt Nam thường chơi thêm một luật, cũng là luật mặc định trên trang này: năm quân không thắng nếu cả hai đầu đều bị quân đối phương chặn. Năm quân phải còn "sống" ít nhất một đầu.',
        'Chỉ quân đối phương mới tính là chặn. Mép bàn không tính, nên năm quân sát mép vẫn thắng nếu đầu còn lại không phải quân đối phương. Khi tắt luật này (chọn "Tự do" trong cài đặt ván), cứ có năm là thắng.',
      ],
      tip: {
        title: 'Vì sao luật này quan trọng',
        text: 'Luật này giúp bên phòng thủ mạnh hơn: một đường đã bị chặn một đầu có thể bị "giết" chỉ bằng một quân ở đầu kia, kể cả khi nó đã dài thành năm. Nhiều thế thắng trong gomoku thường chỉ còn nguy hiểm một nửa ở đây. Phần trung cấp sẽ chỉ ra cái bẫy mà luật này tạo ra.',
      },
    },
    shapes: {
      title: 'Các thế: ba và bốn',
      body: [
        'Bạn không cần đọc cả bàn cờ. Người chơi giỏi chỉ tìm vài thế, vì mỗi thế cho biết ai phải đỡ và phải đỡ ngay hay chưa.',
        'Thế ba là ba quân mà chỉ thêm một nước nữa sẽ thành bốn mở không chặn được. Nếu hai đầu đều trống thì đó là ba mở (ba sống) và phải đỡ ngay. Ba có một ô trống ở giữa (ba gãy) cũng nguy hiểm như vậy. Ba đã bị chặn một đầu là ba chết: vẫn thành bốn được, nhưng bốn đó chặn được.',
        'Thế bốn chỉ cần thêm một quân là thành năm. Phải chặn ngay, đúng ô hoàn thành nó. Bốn mở có hai ô như vậy: đối phương chỉ chặn được một, nên bốn mở là thắng.',
      ],
      bullets: [
        'Ba mở: đỡ ngay, nếu không nó thành bốn mở.',
        'Bốn: chặn ngay, đúng ô tạo thành năm.',
        'Bốn mở: ván cờ đã kết thúc; chỉ có cách không để nó xuất hiện từ đầu.',
      ],
    },
    defence: {
      title: 'Phòng thủ: thứ tự ưu tiên',
      body: [
        'Phần lớn ván thua là do bỏ sót một nước chặn, không phải do đối phương tấn công quá hay. Trước mỗi nước, đi lần lượt từ trên xuống danh sách này và dừng ở dòng đầu tiên đúng.',
      ],
      bullets: [
        'Mình tạo được năm không? Đi ngay.',
        'Đối phương có bốn không? Chặn ô hoàn thành nó.',
        'Mình tạo được bốn mở, hoặc một nước vừa thành bốn vừa thành ba mở không? Đi ngay: đó là nước thắng.',
        'Đối phương có ba mở không? Chặn, hoặc đánh một nước bốn của mình trước (bốn bắt buộc phải đỡ, nên mình được thêm một nước).',
        'Nếu không có gì ở trên thì phát triển: đặt quân ở chỗ vừa nối dài đường của mình vừa cắt đường của đối phương.',
      ],
      tip: {
        title: 'Chặn ba gãy',
        text: 'Chặn ba gãy (như g8 h8 _ j8) vào ô trống ở giữa. Chặn ở một đầu thì đối phương vẫn tạo được bốn; chặn vào giữa thì đường đó hỏng hẳn.',
      },
    },
    blockedEnds: {
      title: 'Chặn hai đầu: bốn mở giả',
      body: [
        'Với luật chặn hai đầu, một thế bốn có hai ô hoàn thành chưa chắc đã là bốn mở. Nếu có quân đối phương nằm cách một đầu một ô (như _ X X X X _ O), bên phòng thủ đánh vào ô trống còn lại: một ô hoàn thành đã bị chiếm, ô kia nếu đi vào sẽ thành năm quân bị chặn cả hai đầu, không thắng.',
        'Cùng ý đó biến ba mở thành ba yếu. Trước khi coi một đường là "mở", hãy nhìn xa hơn đầu trống một ô: nếu có quân đối phương ở đó, chỉ một nước là đóng được cả đường.',
      ],
      tip: {
        title: 'Bài học khi làm engine',
        text: 'Chính máy của trang này lúc đầu cũng sai chỗ này: bảng thế cờ của nó coi "có hai ô hoàn thành" là bốn mở, nên với luật chặn hai đầu nó hoảng hoặc tấn công sai thời điểm. Cách sửa là kiểm tra với từng ô trống: nếu đối phương đặt một quân ở đó, có giết được mọi đường năm không.',
      },
    },
    doubleThreats: {
      title: 'Đòn đôi: bốn-ba và ba-ba',
      body: [
        'Một đe doạ đơn lẻ thì luôn chặn được. Ván cờ được quyết định bằng một nước tạo hai đe doạ cùng lúc, vì đối phương chỉ có một nước để đỡ cả hai.',
        'Bốn-ba tạo một thế bốn (bắt buộc chặn ngay) và một ba mở trên đường khác. Sau nước chặn bắt buộc, ba mở thành bốn mở. Ba-ba tạo hai ba mở: đối phương chặn một, đường kia thành bốn mở. Bốn-bốn (hai thế bốn) còn thắng nhanh hơn.',
      ],
      bullets: [
        'Khác với renju, caro Việt Nam cho phép mọi loại đòn đôi với cả hai bên.',
        'Khi thấy đối phương sắp tạo được đòn đôi ở nước sau, hãy chặn ngay ô giao nhau của hai đường, trước khi họ đi vào đó.',
      ],
    },
    vcf: {
      title: 'Thắng bằng chuỗi bốn (VCF)',
      body: [
        'VCF (victory by continuous fours) là chuỗi nước mà mỗi nước tấn công đều tạo thế bốn. Đối phương không có lựa chọn: mỗi thế bốn phải chặn đúng một ô, nên bạn tính được cả chuỗi trong đầu. Chuỗi kết thúc bằng bốn-bốn hoặc bốn-ba không chặn được.',
        'Người anh của nó là VCT (victory by continuous threats), dùng thêm cả ba mở. Mạnh hơn nhưng khó tính hơn, vì ba mở có nhiều cách đỡ.',
        'Engine được xây quanh ý tưởng này. Cấp Khó của trang này tìm chuỗi VCF và VCT trước mọi thứ khác, và engine của cấp Địa ngục cũng làm vậy ngay trong phần tìm kiếm của nó.',
      ],
      tip: {
        title: 'Luyện tập',
        text: 'Trước mỗi nước, đếm các thế bốn của mình: có chuỗi nào kết thúc bằng đòn đôi không? Rồi làm tương tự cho đối phương. Phần lớn các ván giữa người chơi giỏi được quyết định bởi người tìm ra VCF trước.',
      },
    },
    firstMove: {
      title: 'Đi trước là lợi thế rất lớn',
      body: [
        'Gomoku trên bàn 15×15 không giới hạn đã được giải: bên đi trước thắng nếu chơi hoàn hảo (L. Victor Allis, 1994). Luật chặn hai đầu giúp phòng thủ dễ hơn, nhưng các thử nghiệm engine của chúng tôi cho thấy đi trước vẫn gần như quyết định.',
        'Số liệu đo được khi xây cấp Địa ngục: engine Tengen tự đánh với chính nó, 1 giây mỗi nước, bên đi trước thắng 80/80 ván. Khi đi sau trước chính nó nhưng được nghĩ lâu gấp bốn lần, nó chỉ không thua 3/40 ván trên bàn 15×15 và 1/40 ván trên bàn 20×20. Rapfi, engine đang chơi cấp Địa ngục, thắng cả 36 ván nó đi trước trong các thử nghiệm sách khai cuộc.',
      ],
      bullets: [
        'Muốn thắng máy, hãy chọn đi trước. Mọi ván người chơi thắng trên trang đến nay đều là ván đi trước.',
        'Khi máy đi trước, nó thắng cả hai ván đã ghi lại, sau 11 và 13 nước.',
        'Khi đi sau, hãy phòng thủ bằng những quân đồng thời nối dài đường của mình, để các nước chặn sau này biến thành đe doạ.',
      ],
    },
    opening: {
      title: 'Khai cuộc: cấp Địa ngục đi thế nào',
      body: [
        'Hãy bắt đầu gần giữa bàn: các đường cần chỗ để phát triển về mọi hướng. Cấp Địa ngục dùng sách khai cuộc: với các nước đầu nó không suy nghĩ, mà đi những nước một phân tích engine dài đã chọn sẵn (2.489 thế cờ).',
        'Khi người chơi đi nước đầu ở giữa, máy luôn đáp vào ô chéo bên cạnh. Khi X tạo một đường hai chéo, sách chặn ở đầu xa quân của máy hơn.',
      ],
      bullets: [
        'Sách được tạo bằng cách hỏi engine, với từng thế cờ, nước đáp nào để lại ít cơ hội nhất cho bên đi trước. Giữa các nước tốt ngang nhau, máy chọn ngẫu nhiên để không lặp lại chính mình.',
        'Sách chỉ có vài nước đầu. Sau đó engine tự tìm kiếm, và đó là lúc người chơi giỏi bắt đầu tìm ra cơ hội.',
      ],
    },
    realGame: {
      title: 'Một ván máy đã thua',
      body: [
        'Trong tuần đầu tiên trên trang chính thức, ba người chơi đã thắng cấp Địa ngục, đều là đi trước và đều với cùng một hình khai cuộc (hai ván bị dịch sang một cột). Đây là một trong các ván đó, phát lại từng nước.',
        'Nước 4 (j12) và nước 6 (m12) là của máy, lấy từ sách khai cuộc cũ. Sau này phân tích dài cho thấy sau m12 người chơi đã có đường thắng ép buộc. Cuối ván là một chuỗi VCF: m7, p10 và o9 đều là thế bốn, và o9 tạo hai thế bốn cùng lúc (l6 và q11), máy chỉ chặn được một.',
      ],
      bullets: [
        'Sau các ván này sách được tạo lại và phân tích sâu hơn: ở nước 4 giờ máy đi m9, và các thế cờ người chơi mạnh hay đi tới được kiểm tra kỹ. Trong thử nghiệm mà một người chơi mạnh chọn từng nước, số khai cuộc đã thua sẵn khi hết sách giảm từ 13/60 xuống 0.',
        'Máy cũng nhớ các ván thua trên trình duyệt của bạn: nước nào dẫn đến thua thì lần sau tránh. Giờ nó nhận ra thế cờ theo hình dạng, nên cùng một khai cuộc dịch sang chỗ khác trên bàn cũng bị nhận ra, như hai ván bị dịch cột ở trên.',
      ],
    },
    beatHell: {
      title: 'Cách thắng cấp Địa ngục',
      body: [
        'Để tìm câu trả lời, một bản Rapfi mạnh hơn (4 giây mỗi nước) đã đi trước và đấu 150 ván với cấp Địa ngục, đúng như trang chơi trên một máy chậm: sách khai cuộc, rồi Rapfi 2 giây mỗi nước trên một luồng. Ở ba nước đầu, bên tấn công chọn ngẫu nhiên trong các nước gần tốt nhất, để các ván trải qua nhiều kiểu khai cuộc. Bên tấn công thắng 130 ván, cấp Địa ngục thắng 14, và 6 ván kín bàn.',
        'Ván nào sách cũng đi đủ ba nước đầu của máy, và không ván thua nào trong 130 ván do nước sách: lần nào đường thắng ép buộc cũng xuất hiện ngay sau một nước engine tự tìm kiếm. Vậy việc của khai cuộc là ra khỏi sách mà vẫn giữ thế chủ động; ván cờ được quyết định ở trung cuộc.',
        'Các đường dưới đây bắt đầu bằng X ở k11 giữa bàn, máy luôn đáp j10. Lật đối xứng qua đường chéo k11 đến j10 thì vẫn y như vậy (l10 thành j12, m10 thành j13).',
      ],
      bullets: [
        'l10, đường tốt nhất: sách đáp m9; đi i12, sách đi m11. Sau đó engine tự nghĩ, và trong cả 6 ván theo đường này bên tấn công đã có đường thắng ép buộc ở nước thứ 5 hoặc 6 của mình (ví dụ đầu tiên).',
        'm10: sách đáp l11; đi n10. Bên tấn công thắng cả 8 ván (ví dụ thứ hai).',
        'l11: sách đáp m11; đi k12. Bên tấn công thắng 26/29 ván.',
        'j8 thắng cả 10 ván, sách đáp gì cũng vậy. l9 là yếu nhất: sau khi máy đáp m9, đi k10 chỉ thắng 2/7.',
        'Sau khai cuộc: một nửa số đường thắng ép buộc xuất hiện trong khoảng nước thứ 7 đến 19 của bạn, và phần lớn ván kết thúc bằng một chuỗi 2 đến 4 thế bốn. Hãy liên tục tạo ba và bốn buộc máy phải đỡ, ở gần quân của mình, và trước mỗi nước hãy tìm bốn-ba hoặc một chuỗi VCF.',
      ],
      tip: {
        title: 'Máy học từ bạn',
        text: 'Máy nhớ trên trình duyệt của bạn các ván nó đã thua, và lần sau tránh nước dẫn đến thua. Đi lại y nguyên một ván đã thắng hiếm khi thắng được lần hai: hãy học khai cuộc và ý tưởng, đừng học thuộc nước. Trên máy mạnh nó còn nghĩ với tối đa 4 luồng, nên mạnh hơn một chút so với các thử nghiệm này.',
      },
    },
    practice: {
      title: 'Cách luyện tập',
      body: [
        'Chơi với máy từ cấp Dễ trở lên. Khi đang học hãy đi trước, và sau mỗi ván thua hãy quay lại nước mà đối phương có thế bốn hoặc ba mở bạn đã không thấy.',
        'Từ cấp Dễ trở lên, máy đều chơi bằng engine Tengen, chỉ khác ở chỗ được tính trước bao xa: Dễ tính một nước và hay cố ý chọn nước kém hơn, Trung bình tính ba nước, Khó tính tám nước, có thêm sách khai cuộc và các bài học từ ván thua. Địa ngục là Rapfi, một engine mạnh hơn nhiều. Thắng đều cấp Khó đã là một thành tích thật sự.',
      ],
    },
  },
  examples: {
    five: {
      title: 'Năm quân liền nhau là thắng',
      caption: 'X đi j8, có f8 đến j8: năm quân hàng ngang.',
    },
    overline: {
      title: 'Sáu quân cũng thắng',
      caption: 'X lấp ô trống i8: sáu quân từ f8 đến k8. Caro tính là thắng.',
    },
    blockedFive: {
      title: 'Bị chặn hai đầu: không thắng',
      caption:
        'X có f8 đến j8, nhưng O đã đứng ở e8 và k8. Theo luật chặn hai đầu, năm quân này không tính và ván cờ tiếp tục.',
    },
    edgeFive: {
      title: 'Mép bàn không phải là chặn',
      caption:
        'X có a8 đến e8, sát mép trái. O chặn đầu phải ở f8, nhưng mép bàn không tính, nên X thắng.',
    },
    openThree: {
      title: 'Ba mở',
      caption:
        'g8 h8 i8, hai đầu f8 và j8 trống (và còn chỗ phía sau). Nếu O không đỡ, X đi f8 hoặc j8 thành bốn mở. O phải chặn ở f8 hoặc j8.',
    },
    splitThree: {
      title: 'Ba gãy',
      caption:
        'g8 h8 _ j8 cũng là ba mở: X đi i8 là thành bốn mở. Các ô có vòng là chỗ có thể chặn; ô giữa i8 là tốt nhất.',
    },
    closedThree: {
      title: 'Ba chết',
      caption: 'O đã đứng ở f8. X vẫn tạo được bốn (j8), nhưng O sẽ chặn ở k8. Chưa cần đỡ ngay.',
    },
    four: {
      title: 'Thế bốn',
      caption: 'O ở f8 chặn một đầu. Nước sau X thắng ở k8 nếu O không chặn ngay.',
    },
    openFour: {
      title: 'Bốn mở',
      caption:
        'g8 đến j8, hai đầu f8 và k8 đều trống: O chỉ chặn được một, X đi ô còn lại và thắng.',
    },
    blockGap: {
      title: 'Chặn ba gãy vào giữa',
      caption:
        'O đi i8. Chặn ở f8 hay k8 thì X vẫn tạo được bốn; chặn vào giữa thì đường này hỏng hẳn.',
    },
    fakeOpenFour: {
      title: 'Bốn mở giả',
      caption:
        'X có g8 đến j8, hai ô f8 và k8 trống, nhưng O đứng ở l8. O đi f8, giờ X đi k8 thành năm quân bị O chặn cả hai đầu: không thắng. Nếu không có luật chặn hai đầu thì đây là bốn mở.',
    },
    fourThree: {
      title: 'Bốn-ba',
      caption:
        'X đi j8 vừa thành bốn hàng ngang (O buộc phải chặn k8) vừa thành ba mở hàng dọc (j6 j7 j8). X đi tiếp j9 thành bốn mở hàng dọc, rồi j5 là năm.',
    },
    doubleThree: {
      title: 'Ba-ba',
      caption:
        'X đi i8 tạo hai ba mở: hàng ngang (g8 h8 i8) và hàng dọc (i6 i7 i8). O chặn hàng dọc ở i9, X đi j8 thành bốn mở hàng ngang và thắng ở k8.',
    },
    vcf: {
      title: 'Một chuỗi VCF',
      caption:
        'Nước nào của X cũng là thế bốn. i8 buộc O chặn j8. i9 tạo hai thế bốn cùng lúc (cột i và đường chéo h8 i9 j10 k11): O chặn i7, X thắng ở g7.',
    },
    bookOpening: {
      title: 'Các nước đầu theo sách của cấp Địa ngục (bàn 20×20)',
      caption:
        'X bắt đầu ở k11 giữa bàn; máy đáp chéo ở j10. X tạo đường hai chéo bằng l10, sách chặn đầu xa ở m9.',
    },
    realGame: {
      title: 'Một ván thật máy đã thua (39 nước)',
      caption:
        'Ô có vòng: nước 4 và 6 của sách cũ. Xem đến cuối: từ nước 33 người chơi đánh một chuỗi VCF (m7, p10, o9) và thắng trên đường chéo l6 đến p10.',
    },
    hellLineA: {
      title: 'Thắng cấp Địa ngục: đường l10 (25 nước)',
      caption:
        'Nước 1 đến 6 là đường ở trên, các nước của máy lấy từ sách. Ô có vòng: h14, nước đầu tiên máy tự tìm kiếm, sau đó X đã có đường thắng ép buộc. Từ nước 19 nước nào của X cũng là thế bốn (l12, l13), i10 tạo hai thế bốn cùng lúc (h9 và m14), và h9 hoàn thành đường chéo h9 đến l13.',
    },
    hellLineB: {
      title: 'Thắng cấp Địa ngục: đường m10 (27 nước)',
      caption:
        'Sách đi j10, l11 và j9. Ô có vòng: j7, nước đầu tiên máy tự tìm kiếm, cho X cơ hội thắng. X dồn quân về phía phải; l12 tạo hai thế bốn cùng lúc (k12 và p12), và k12 thắng trên hàng 12.',
    },
  },
  playLink: 'Chơi caro với máy',
  sourcesTitle: 'Nguồn tham khảo',
  sources: [
    'Wikipedia: Gomoku (luật, các biến thể, kết quả đã giải)',
    'Wikipedia tiếng Việt: Cờ caro',
    'L. V. Allis, Searching for Solutions in Games and Artificial Intelligence (1994): gomoku là thế thắng cho bên đi trước',
    'Gomocup: giải đấu engine gomoku và renju',
    'Rapfi: engine đứng sau cấp Địa ngục',
  ],
};
