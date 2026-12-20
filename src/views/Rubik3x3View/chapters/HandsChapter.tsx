import { ReactNode } from 'react';
import HandView, { HAND_COLOR, TFinger, TViewFace } from 'src/components/rubik/HandView';
import TurnCube from 'src/components/rubik/TurnCube';
import {
  HAND_SOURCES,
  HOME_GRIP,
  MOVE_TRICKS,
  THandSource,
  TRIGGERS,
} from 'src/configs/rubikHands.config';
import { defineMessages } from 'src/i18n/define';
import { getLocale } from 'src/i18n/server';
import { AlgText, Bullets, Callout, P } from '../parts';
import { ChapterHeading, SectionHeading } from './headings';

type TTip = { text: string; sources?: Array<THandSource> };

const TEXT = defineMessages<{
  intro: string;
  legend: (right: ReactNode, left: ReactNode) => ReactNode;
  rightHand: string;
  leftHand: string;
  fingerNames: Record<TFinger, string>;
  gripSteps: Array<{ title: string; text: string }>;
  gripViews: Record<'front' | 'back' | 'top', string>;
  gripCheckTitle: string;
  gripChecks: Array<string>;
  gripTips: Array<TTip>;
  movesIntro: string;
  viewNames: Record<TViewFace, string>;
  result: string;
  otherMoves: Array<TTip>;
  triggersIntro: string;
  triggerFingers: Record<string, string>;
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
      'Fast solvers do not move their hands much faster, they move them less: most moves are one finger or a small wrist turn, and the cube never leaves the home grip. Learn the grip first, then one move at a time. This chapter assumes a right-handed, two-handed solver; where sources differ, one common way is shown.',
    legend: (right, left) => (
      <>
        In the pictures {right} is the right hand and {left} the left hand. The white dot is where
        the fingertip touches, the curved arrow is the way it pushes (computed from the move
        itself). Pale fingers only hold.
      </>
    ),
    rightHand: 'blue',
    leftHand: 'purple',
    fingerNames: { thumb: 'thumb', index: 'index', middle: 'mid', ring: 'ring' },
    gripSteps: [
      {
        title: 'Face the cube',
        text: 'Keep one colour on top and one facing you, at chest height, elbows relaxed, not resting on the table.',
      },
      {
        title: 'Hands on the two sides',
        text: 'Left palm against the left face, right palm against the right face. The palms stay loose.',
      },
      {
        title: 'Thumbs in front',
        text: 'Each thumb on the front face, on its own side column, about the middle row. They carry the cube.',
      },
      {
        title: 'Three fingers behind',
        text: 'On the back face: index at the top row, middle finger at the middle row, ring finger at the bottom row. Each hand stays in its own side column.',
      },
      {
        title: 'Little fingers rest underneath',
        text: 'They only support the bottom and do not turn anything in the basic grip.',
      },
    ],
    gripViews: {
      front: 'What you see: only the two thumbs',
      back: 'From behind (so your right hand is on the left of the picture)',
      top: 'From above: index fingers at the back edge, ready to flick',
    },
    gripCheckTitle: 'Check yourself before going on',
    gripChecks: [
      'Lift one index finger: the cube must not wobble or fall.',
      'Do R then R’: the right thumb goes up to the top and comes back to the front, without letting go.',
      'Do U then U’: only an index finger moves.',
    ],
    gripTips: [
      {
        text: 'Hold loosely. A "death grip" slows every move and tires your hands.',
        sources: ['zeroplay', 'learnCube'],
      },
      {
        text: 'Some put the left thumb in the middle of the front face instead of the side column. Both are fine.',
        sources: ['cubelelo'],
      },
      {
        text: 'Keep your hands quiet and the cube steady in the air. Turning too hard makes the cube catch mid-turn (lockup).',
        sources: ['cubeskills'],
      },
    ],
    movesIntro:
      'A letter alone is a quarter turn clockwise as if you look straight at that face; with ’ it is the other way. Each card shows the turn (left) and what your fingers do (right). Do it slowly 10 times before the next one.',
    viewNames: {
      front: 'Seen from the front',
      back: 'Seen from behind',
      right: 'Seen from the right side (front is on the left)',
      left: 'Seen from the left side (front is on the right)',
      top: 'Seen from above (front is at the bottom)',
    },
    result: 'The turn',
    otherMoves: [
      {
        text: 'B: rarely needed. The simplest way is to rotate the whole cube so B is on top and do it like U.',
        sources: ['ruwix'],
      },
      {
        text: 'M’ (middle slice, seen from the front it goes up): flick it from the bottom-back with a ring finger. Checked in simulation; the sources say little about it.',
      },
    ],
    triggersIntro:
      'A trigger is a short group of moves that appears in many algorithms. Read each row left to right: the cube just before the move, then the finger to use. Practise until the four moves feel like one motion.',
    triggerFingers: {
      R: 'right wrist, up',
      "R'": 'right wrist, down',
      U: 'right index',
      "U'": 'left index',
      F: 'right index',
      "F'": 'right thumb',
    },
    triggerNote:
      'You may read guides that do R and R’ with an index or ring finger flick. Those are extra techniques for later; start with the wrist.',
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
            text: 'Repeat the sexy move and Sune 6 times each, then T-perm, without stopping between moves. zeroplay targets under 4 seconds for the 6 sexy moves.',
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
      'Người giải nhanh không hẳn là tay nhanh hơn, mà là tay cử động ít hơn: phần lớn nước xoay chỉ cần một ngón hoặc xoay nhẹ cổ tay, và khối luôn ở cách cầm gốc. Hãy học cách cầm trước, rồi tập từng nước. Chương này viết cho người thuận tay phải, cầm hai tay; chỗ nào các nguồn khác nhau thì chỉ vẽ một cách phổ biến.',
    legend: (right, left) => (
      <>
        Trong hình, {right} là tay phải, {left} là tay trái. Chấm trắng là chỗ đầu ngón chạm vào,
        mũi tên cong là hướng ngón đẩy (tính từ chính nước xoay). Ngón mờ chỉ giữ khối, không đẩy.
      </>
    ),
    rightHand: 'màu xanh',
    leftHand: 'màu tím',
    fingerNames: { thumb: 'cái', index: 'trỏ', middle: 'giữa', ring: 'áp út' },
    gripSteps: [
      {
        title: 'Đặt khối trước mặt',
        text: 'Một màu ở trên, một màu hướng về bạn, ngang ngực, khuỷu tay thả lỏng, không tì khối xuống bàn.',
      },
      {
        title: 'Hai tay ở hai bên',
        text: 'Lòng bàn tay trái áp mặt trái, lòng bàn tay phải áp mặt phải. Lòng bàn tay để lỏng.',
      },
      {
        title: 'Ngón cái ở mặt trước',
        text: 'Mỗi ngón cái đặt ở mặt trước, trên cột phía tay đó, khoảng hàng giữa. Hai ngón cái là chỗ đỡ khối.',
      },
      {
        title: 'Ba ngón ở mặt sau',
        text: 'Trên mặt sau: ngón trỏ ở hàng trên, ngón giữa ở hàng giữa, ngón áp út ở hàng dưới. Tay nào nằm ở cột phía tay đó.',
      },
      {
        title: 'Ngón út đỡ phía dưới',
        text: 'Ngón út chỉ tựa nhẹ dưới đáy, ở cách cầm cơ bản không dùng để xoay.',
      },
    ],
    gripViews: {
      front: 'Cái bạn nhìn thấy: chỉ có hai ngón cái',
      back: 'Nhìn từ phía sau (nên tay phải nằm bên trái hình)',
      top: 'Nhìn từ trên: ngón trỏ ở mép sau, sẵn sàng búng',
    },
    gripCheckTitle: 'Tự kiểm tra trước khi học tiếp',
    gripChecks: [
      'Nhấc một ngón trỏ lên: khối không được lắc hay rơi.',
      'Làm R rồi R’: ngón cái phải đi lên mặt trên rồi về lại mặt trước, không buông khối.',
      'Làm U rồi U’: chỉ ngón trỏ cử động.',
    ],
    gripTips: [
      {
        text: 'Cầm lỏng tay. Bóp chặt ("death grip") làm mọi nước chậm và mỏi tay.',
        sources: ['zeroplay', 'learnCube'],
      },
      {
        text: 'Có người đặt ngón cái trái ở ô giữa mặt trước thay vì cột bên. Cách nào cũng được.',
        sources: ['cubelelo'],
      },
      {
        text: 'Giữ tay yên và khối ổn định trên không. Xoay quá mạnh dễ bị vấp (lockup: khối kẹt giữa chừng).',
        sources: ['cubeskills'],
      },
    ],
    movesIntro:
      'Chữ đứng một mình là xoay 1/4 vòng theo chiều kim đồng hồ khi nhìn thẳng vào mặt đó; có dấu ’ là chiều ngược lại. Mỗi thẻ gồm nước xoay (bên trái) và việc của ngón tay (bên phải). Làm chậm 10 lần rồi mới sang nước sau.',
    viewNames: {
      front: 'Nhìn từ phía trước',
      back: 'Nhìn từ phía sau',
      right: 'Nhìn từ bên phải (mặt trước ở bên trái hình)',
      left: 'Nhìn từ bên trái (mặt trước ở bên phải hình)',
      top: 'Nhìn từ trên xuống (mặt trước ở phía dưới hình)',
    },
    result: 'Nước xoay',
    otherMoves: [
      {
        text: 'B: ít khi cần. Cách đơn giản nhất là xoay cả khối cho mặt B lên trên rồi làm như U.',
        sources: ['ruwix'],
      },
      {
        text: 'M’ (lát giữa, nhìn từ trước thì đi lên): dùng ngón áp út gạt từ phía dưới-sau. Đã kiểm bằng mô phỏng; các nguồn nói rất ít về nước này.',
      },
    ],
    triggersIntro:
      'Trigger là nhóm nước ngắn xuất hiện trong rất nhiều công thức. Đọc mỗi hàng từ trái sang phải: hình khối ngay trước nước đó, rồi ngón cần dùng. Tập đến khi bốn nước liền thành một động tác.',
    triggerFingers: {
      R: 'cổ tay phải, lên',
      "R'": 'cổ tay phải, xuống',
      U: 'trỏ phải',
      "U'": 'trỏ trái',
      F: 'trỏ phải',
      "F'": 'cái phải',
    },
    triggerNote:
      'Bạn có thể gặp hướng dẫn làm R, R’ bằng cách búng ngón trỏ hoặc áp út. Đó là kỹ thuật thêm về sau; lúc đầu hãy dùng cổ tay.',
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
            text: 'Lặp sexy move và Sune mỗi cái 6 lần, rồi T-perm, không dừng giữa các nước. zeroplay đặt mục tiêu 6 lần sexy move dưới 4 giây.',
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
      <ol className="mt-3 list-decimal space-y-2 pl-6 leading-relaxed">
        {t.gripSteps.map((step) => (
          <li key={step.title}>
            <strong>{step.title}.</strong> {step.text}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap items-start gap-6">
        {(['front', 'back', 'top'] as const).map((side) => (
          <figure key={side} className="flex flex-col items-center gap-1">
            <HandView
              {...HOME_GRIP[side]}
              fingerNames={t.fingerNames}
              title={t.gripViews[side]}
              width={260}
            />
            <figcaption className="max-w-64 text-center text-xs text-muted-foreground">
              {t.gripViews[side]}
            </figcaption>
          </figure>
        ))}
      </div>
      <Callout title={t.gripCheckTitle}>
        <Bullets items={t.gripChecks} />
      </Callout>
      <Bullets items={tipItems(t.gripTips, t.noSource)} />

      <SectionHeading id="hands-moves" />
      <P>{t.movesIntro}</P>
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {MOVE_TRICKS.map((trick) => (
          <div key={trick.move} className="flex flex-col gap-2 rounded-md border border-border p-3">
            <p className="font-mono text-2xl font-bold">{trick.move}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <figure className="flex flex-col items-center gap-1">
                <TurnCube move={trick.move} title={`${t.result} ${trick.move}`} />
                <figcaption className="text-xs text-muted-foreground">{t.result}</figcaption>
              </figure>
              <figure className="flex min-w-0 flex-col items-center gap-1">
                <HandView
                  {...trick.panel}
                  move={trick.move.replace('2', '')}
                  fingerNames={t.fingerNames}
                  title={t.viewNames[trick.panel.view]}
                />
                <figcaption className="max-w-56 text-center text-xs text-muted-foreground">
                  {t.viewNames[trick.panel.view]}
                </figcaption>
              </figure>
            </div>
            <p className="text-sm leading-relaxed">
              {trick.how[locale]}
              {trick.other && ` ${trick.other[locale]}`}
              <SourceLinks sources={trick.sources} />
            </p>
          </div>
        ))}
      </div>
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
            {trigger.moves.map((move, i) => (
              <figure key={i} className="flex w-28 flex-col items-center gap-1 text-center">
                <TurnCube
                  move={move}
                  setup={trigger.moves.slice(0, i).join(' ')}
                  size={100}
                  title={move}
                />
                <figcaption className="text-xs text-muted-foreground">
                  <span className="block font-mono text-sm font-semibold text-foreground">
                    {i + 1}. {move}
                  </span>
                  {t.triggerFingers[move]}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
      <P>{t.triggerNote}</P>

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
