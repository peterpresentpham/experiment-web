import { ReactNode } from 'react';
import FingerDiagram, { HAND_COLOR } from 'src/components/rubik/FingerDiagram';
import {
  HAND_SOURCES,
  HOME_GRIP,
  MOVE_TRICKS,
  THandSource,
  TRIGGERS,
} from 'src/configs/rubikHands.config';
import { defineMessages } from 'src/i18n/define';
import { getLocale } from 'src/i18n/server';
import { AlgText, Bullets, CardGrid, P } from '../parts';
import { ChapterHeading, SectionHeading } from './headings';

type TTip = { text: string; sources?: Array<THandSource> };

const TEXT = defineMessages<{
  intro: string;
  legend: (right: ReactNode, left: ReactNode) => ReactNode;
  rightHand: string;
  leftHand: string;
  gripCaptions: [string, string];
  gripTips: Array<TTip>;
  movesIntro: string;
  otherMoves: Array<TTip>;
  triggersIntro: string;
  triggerNote: string;
  trainingIntro: string;
  stages: Array<{ title: string; tips: Array<TTip> }>;
  regripTips: Array<TTip>;
  mistakes: Array<TTip>;
  setupTips: Array<TTip>;
  noSource: string;
}>({
  en: {
    intro:
      'Fast solvers do not move their hands faster so much as move them less: each move is one finger, the grip barely changes, and the cube never stops. This chapter shows where each finger goes, then how to train speed step by step. Sources disagree on some details, so every tip links to where it comes from: try the options and keep what feels natural.',
    legend: (right, left) => (
      <>
        Numbers are fingers: 1 thumb, 2 index, 3 middle, 4 ring, W the wrist (the whole hand turns).{' '}
        {right} is the right hand, {left} the left hand. An arrow shows which way that spot of the
        cube moves during the move: it is computed from the move itself, so trust it even where a
        written description says otherwise.
      </>
    ),
    rightHand: 'Blue',
    leftHand: 'purple',
    gripCaptions: ['Seen from the front-right', 'Seen from the front-left'],
    gripTips: [
      {
        text: 'Thumbs on the front face, near the middle row. Index fingers on the back, just above the top layer so they can flick it. Middle and ring fingers wrap around the back and sides.',
        sources: ['zeroplay', 'learnCube'],
      },
      {
        text: 'Hold loosely. A "death grip" slows every move and tires your hands.',
        sources: ['zeroplay', 'learnCube'],
      },
      {
        text: 'This home grip reaches R, U, F and their inverses without moving your hands. Come back to it after every algorithm.',
        sources: ['zeroplay'],
      },
      {
        text: 'Keep your hands quiet and the cube steady in the air. Turning too hard causes lockups (the cube catches mid-turn).',
        sources: ['cubeskills'],
      },
    ],
    movesIntro:
      'Learn the moves one at a time, slowly, with the finger shown. The pictures for left-hand moves are turned so you can see the left face. Each card lists every way the sources describe.',
    otherMoves: [
      {
        text: 'B: no finger trick is given; Ruwix suggests turning the cube so B is on top and doing it like U. Good algorithms avoid B.',
        sources: ['ruwix'],
      },
      {
        text: 'M: a reader on Ruwix uses the left ring finger from the back. Not confirmed by any article we could read.',
        sources: ['ruwix'],
      },
    ],
    triggersIntro:
      'A trigger is a short group of moves that appears in many algorithms. Each picture is the cube just before that move, with the finger to use. Practise each trigger until it is one smooth motion, then speed it up.',
    triggerNote:
      "zeroplay fingers R with the right index (flick) and R' with the right ring finger instead of the wrist; try both.",
    trainingIntro:
      'Go through the stages in order. Move on when the current one feels easy, not when you are tired of it.',
    stages: [
      {
        title: '1. Correct before fast (first weeks)',
        tips: [
          {
            text: "Do every move with the finger from the cards above, slowly. Use R U R' U' as your test: 6 times in a row brings the cube back to solved.",
            sources: ['zeroplay'],
          },
          {
            text: 'Do not use your wrist for U, and do not turn one face with both hands.',
            sources: ['zeroplay', 'learnCube'],
          },
        ],
      },
      {
        title: '2. Smooth triggers',
        tips: [
          {
            text: 'Repeat the sexy move and Sune 6 times each, then T-perm, without stopping between moves. zeroplay sets a target of under 4 seconds per cycle.',
            sources: ['zeroplay'],
          },
          {
            text: 'Metronome: start at 60 BPM, one move per beat. After 30 seconds without a mistake, add 10 BPM. zeroplay aims for 180+ BPM on the sexy move.',
            sources: ['zeroplay'],
          },
        ],
      },
      {
        title: '3. Whole algorithms',
        tips: [
          {
            text: 'Take a set (PLL or OLL) and run each algorithm many times at speed, the same fingering every time.',
          },
          {
            text: 'Have more than one fingering for the same algorithm, starting from different hand positions, so you can start it however your hands happen to be.',
            sources: ['cubeskills'],
          },
        ],
      },
      {
        title: '4. Both hands, fewer regrips',
        tips: [
          {
            text: 'Train your weaker hand. A drill for right-handed solvers: solve without any R moves.',
            sources: ['cubeskills'],
          },
          {
            text: 'Practise the regrip before each algorithm, using last-slot or last-layer scrambles.',
            sources: ['cubeskills'],
          },
          {
            text: 'In competition keep your usual finger tricks; this is not the time for new ones.',
            sources: ['cubeskills'],
          },
        ],
      },
    ],
    regripTips: [
      {
        text: 'Ideally you never regrip. Regrips happen before a different group of faces, after y rotations and between steps.',
        sources: ['learnCube', 'zeroplay'],
      },
      {
        text: 'If one finger is busy, use another: when the right thumb is busy, do F with the left index.',
        sources: ['learnCube', 'zeroplay'],
      },
      {
        text: 'Choose algorithms that flow in your hands and predict the next move so the grip is ready.',
        sources: ['zeroplay'],
      },
    ],
    mistakes: [
      { text: 'Wrist turns for U.', sources: ['zeroplay', 'learnCube'] },
      { text: 'Turning a single face with two hands.', sources: ['zeroplay'] },
      { text: 'Regripping after every move.', sources: ['zeroplay'] },
      { text: 'Rushing before the moves are accurate.', sources: ['zeroplay'] },
      { text: 'Ignoring the weaker hand.', sources: ['zeroplay', 'cubeskills'] },
      { text: 'Slamming the cube on the table, and the death grip.', sources: ['learnCube'] },
    ],
    setupTips: [
      {
        text: 'Medium tension, silicone lube and medium-strength magnets. A cube that turns smoothly helps you avoid lockups.',
      },
    ],
    noSource: 'no readable source',
  },
  vi: {
    intro:
      'Người giải nhanh không hẳn là di chuyển tay nhanh hơn, mà là di chuyển ít hơn: mỗi nước chỉ một ngón, gần như không đổi cách cầm, và khối không bao giờ dừng. Chương này chỉ vị trí từng ngón, rồi cách tập để nhanh dần theo từng giai đoạn. Các nguồn có chỗ không thống nhất, nên mỗi mẹo đều có link tới nguồn: thử các cách và giữ cách bạn thấy tự nhiên.',
    legend: (right, left) => (
      <>
        Số là ngón tay: 1 ngón cái, 2 ngón trỏ, 3 ngón giữa, 4 ngón áp út, W là cổ tay (cả bàn tay
        xoay). {right} là tay phải, {left} là tay trái. Mũi tên cho biết chỗ đó của khối đi về hướng
        nào khi làm nước xoay: nó được tính từ chính nước xoay, nên hãy tin mũi tên kể cả khi lời mô
        tả nói khác.
      </>
    ),
    rightHand: 'Màu xanh',
    leftHand: 'màu tím',
    gripCaptions: ['Nhìn từ trước-phải', 'Nhìn từ trước-trái'],
    gripTips: [
      {
        text: 'Ngón cái ở mặt trước, gần hàng giữa. Ngón trỏ ở mặt sau, ngay trên tầng trên để búng được. Ngón giữa và áp út ôm phía sau và hai bên.',
        sources: ['zeroplay', 'learnCube'],
      },
      {
        text: 'Cầm lỏng tay. Bóp chặt ("death grip") làm mọi nước chậm và mỏi tay.',
        sources: ['zeroplay', 'learnCube'],
      },
      {
        text: 'Cách cầm gốc này làm được R, U, F và chiều ngược của chúng mà không phải dời tay. Sau mỗi công thức, quay về cách cầm này.',
        sources: ['zeroplay'],
      },
      {
        text: 'Giữ tay yên và khối ổn định trên không. Xoay quá mạnh dễ bị vấp (lockup: khối kẹt giữa chừng).',
        sources: ['cubeskills'],
      },
    ],
    movesIntro:
      'Tập từng nước một, chậm, bằng đúng ngón trong hình. Hình của các nước tay trái được xoay để bạn thấy mặt trái. Mỗi thẻ liệt kê mọi cách mà các nguồn mô tả.',
    otherMoves: [
      {
        text: 'B: không có finger trick; Ruwix gợi ý xoay khối để B lên trên rồi làm như U. Công thức tốt thường tránh B.',
        sources: ['ruwix'],
      },
      {
        text: 'M: một người đọc trên Ruwix dùng ngón áp út trái từ phía sau. Chưa có bài viết nào đọc được xác nhận.',
        sources: ['ruwix'],
      },
    ],
    triggersIntro:
      'Trigger là nhóm nước ngắn xuất hiện trong rất nhiều công thức. Mỗi hình là khối ngay trước nước đó, kèm ngón cần dùng. Tập từng trigger đến khi nó thành một động tác liền, rồi mới tăng tốc.',
    triggerNote:
      "zeroplay làm R bằng ngón trỏ phải (búng) và R' bằng ngón áp út phải thay vì cổ tay; hãy thử cả hai.",
    trainingIntro:
      'Đi qua các giai đoạn theo thứ tự. Chuyển sang giai đoạn sau khi giai đoạn hiện tại đã thấy dễ, không phải khi đã chán.',
    stages: [
      {
        title: '1. Đúng trước, nhanh sau (vài tuần đầu)',
        tips: [
          {
            text: "Làm mọi nước bằng đúng ngón trong các thẻ ở trên, thật chậm. Dùng R U R' U' để kiểm tra: làm 6 lần liên tục khối sẽ về như cũ.",
            sources: ['zeroplay'],
          },
          {
            text: 'Không dùng cổ tay cho U, và không xoay một mặt bằng cả hai tay.',
            sources: ['zeroplay', 'learnCube'],
          },
        ],
      },
      {
        title: '2. Trigger mượt',
        tips: [
          {
            text: 'Lặp sexy move và Sune mỗi cái 6 lần, rồi T-perm, không dừng giữa các nước. zeroplay đặt mục tiêu dưới 4 giây mỗi vòng.',
            sources: ['zeroplay'],
          },
          {
            text: 'Metronome: bắt đầu 60 BPM, mỗi nhịp 1 nước. Sau 30 giây không sai, tăng 10 BPM. zeroplay đặt mục tiêu 180+ BPM cho sexy move.',
            sources: ['zeroplay'],
          },
        ],
      },
      {
        title: '3. Cả công thức',
        tips: [
          {
            text: 'Lấy một bộ (PLL hoặc OLL) và chạy từng công thức nhiều lần ở tốc độ cao, lần nào cũng đúng một cách đặt ngón.',
          },
          {
            text: 'Có hơn một cách đặt ngón cho cùng một công thức, bắt đầu từ các vị trí tay khác nhau, để tay đang ở đâu cũng vào được.',
            sources: ['cubeskills'],
          },
        ],
      },
      {
        title: '4. Hai tay đều, ít đổi cầm',
        tips: [
          {
            text: 'Tập tay yếu hơn. Bài tập cho người thuận tay phải: giải mà không dùng nước R nào.',
            sources: ['cubeskills'],
          },
          {
            text: 'Tập động tác đổi cầm trước mỗi công thức, dùng các bài xáo chỉ còn khe cuối hoặc tầng cuối.',
            sources: ['cubeskills'],
          },
          {
            text: 'Khi thi đấu, giữ finger trick quen thuộc; đó không phải lúc thử cái mới.',
            sources: ['cubeskills'],
          },
        ],
      },
    ],
    regripTips: [
      {
        text: 'Lý tưởng là không bao giờ đổi cầm. Đổi cầm thường xảy ra trước một nhóm mặt khác, sau khi xoay y và giữa các bước.',
        sources: ['learnCube', 'zeroplay'],
      },
      {
        text: 'Ngón này bận thì dùng ngón khác: ngón cái phải đang bận thì làm F bằng ngón trỏ trái.',
        sources: ['learnCube', 'zeroplay'],
      },
      {
        text: 'Chọn công thức xoay thuận tay và đoán trước nước tiếp theo để tay sẵn sàng.',
        sources: ['zeroplay'],
      },
    ],
    mistakes: [
      { text: 'Dùng cổ tay để xoay U.', sources: ['zeroplay', 'learnCube'] },
      { text: 'Xoay một mặt bằng cả hai tay.', sources: ['zeroplay'] },
      { text: 'Đổi cầm sau mỗi nước.', sources: ['zeroplay'] },
      { text: 'Vội tăng tốc khi các nước còn chưa chính xác.', sources: ['zeroplay'] },
      { text: 'Bỏ quên tay yếu.', sources: ['zeroplay', 'cubeskills'] },
      { text: 'Đập khối xuống bàn, và bóp khối quá chặt.', sources: ['learnCube'] },
    ],
    setupTips: [
      {
        text: 'Độ căng vừa, dầu silicone, nam châm lực vừa. Khối xoay mượt giúp tránh vấp.',
      },
    ],
    noSource: 'chưa có nguồn đọc được',
  },
});

function SourceLinks({ sources }: { sources: Array<THandSource> }) {
  return (
    <span className="ml-1 text-xs text-muted-foreground">
      (
      {sources.map((id, i) => (
        <span key={id}>
          {i > 0 && ', '}
          <a href={HAND_SOURCES[id].url} target="_blank" rel="noreferrer" className="underline">
            {HAND_SOURCES[id].name}
          </a>
        </span>
      ))}
      )
    </span>
  );
}

function tipItems(tips: Array<TTip>, noSource: string): Array<ReactNode> {
  return tips.map((tip, i) => (
    <span key={i}>
      {tip.text}
      {tip.sources ? (
        <SourceLinks sources={tip.sources} />
      ) : (
        <span className="ml-1 text-xs text-muted-foreground">({noSource})</span>
      )}
    </span>
  ));
}

const TRICKS_BY_MOVE = new Map(MOVE_TRICKS.map((trick) => [trick.move, trick]));

/** Grip, finger tricks for every move, triggers and a staged plan to turn faster. */
export default async function HandsChapter() {
  const locale = await getLocale();
  const t = TEXT[locale];
  const swatch = (color: string, label: string) => <strong style={{ color }}>{label}</strong>;

  return (
    <section>
      <ChapterHeading id="hands" />
      <P>{t.intro}</P>
      <P>{t.legend(swatch(HAND_COLOR.right, t.rightHand), swatch(HAND_COLOR.left, t.leftHand))}</P>

      <SectionHeading id="hands-grip" />
      <div className="mt-3 flex flex-wrap gap-6">
        {HOME_GRIP.map((grip, i) => (
          <figure key={i} className="flex flex-col items-center gap-1">
            <FingerDiagram marks={grip.marks} view={grip.view} title={t.gripCaptions[i]} />
            <figcaption className="text-xs text-muted-foreground">{t.gripCaptions[i]}</figcaption>
          </figure>
        ))}
      </div>
      <Bullets items={tipItems(t.gripTips, t.noSource)} />

      <SectionHeading id="hands-moves" />
      <P>{t.movesIntro}</P>
      <CardGrid>
        {MOVE_TRICKS.map((trick) => (
          <div
            key={trick.move}
            className="flex flex-col items-center gap-2 rounded-md border border-border p-3"
          >
            <p className="font-mono text-2xl font-bold">{trick.move}</p>
            <FingerDiagram marks={trick.marks} view={trick.view} title={trick.move} />
            <ul className="w-full list-disc space-y-1 pl-5 text-sm">
              {trick.techniques.map((technique, i) => (
                <li key={i}>
                  {technique.text[locale]}
                  <SourceLinks sources={technique.sources} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </CardGrid>
      <Bullets items={tipItems(t.otherMoves, t.noSource)} />

      <SectionHeading id="hands-triggers" />
      <P>{t.triggersIntro}</P>
      {TRIGGERS.map((trigger) => (
        <div key={trigger.id} className="mt-6">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-semibold">{trigger.name}</p>
            <AlgText alg={trigger.moves.join(' ')} />
          </div>
          <div className="mt-2 flex flex-wrap gap-4">
            {trigger.moves.map((move, i) => {
              const trick = TRICKS_BY_MOVE.get(move)!;
              return (
                <figure key={i} className="flex flex-col items-center gap-1">
                  <FingerDiagram
                    marks={trick.marks}
                    view={trick.view}
                    setup={trigger.moves.slice(0, i).join(' ')}
                    size={100}
                    title={move}
                  />
                  <figcaption className="font-mono text-sm font-semibold">
                    {i + 1}. {move}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      ))}
      <P>
        {t.triggerNote}
        <SourceLinks sources={['zeroplay']} />
      </P>

      <SectionHeading id="hands-training" />
      <P>{t.trainingIntro}</P>
      {t.stages.map((stage) => (
        <div key={stage.title}>
          <p className="mt-4 font-semibold">{stage.title}</p>
          <Bullets items={tipItems(stage.tips, t.noSource)} />
        </div>
      ))}

      <SectionHeading id="hands-regrips" />
      <Bullets items={tipItems(t.regripTips, t.noSource)} />

      <SectionHeading id="hands-mistakes" />
      <Bullets items={tipItems(t.mistakes, t.noSource)} />

      <SectionHeading id="hands-setup" />
      <Bullets items={tipItems(t.setupTips, t.noSource)} />
    </section>
  );
}
