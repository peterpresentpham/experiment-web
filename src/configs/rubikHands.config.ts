import type { TLocalized } from 'src/i18n/define';
import type { TFingerMark } from 'src/lib/cube/render';

/** Pages the finger-trick chapter is based on. */
export const HAND_SOURCES = {
  ruwix: { name: 'Ruwix', url: 'https://ruwix.com/the-rubiks-cube/fingertricks/' },
  zeroplay: { name: 'zeroplay', url: 'https://zeroplay.io/docs/rubik/tutorials/finger-tricks' },
  learnCube: {
    name: 'Learn Cube',
    url: 'https://ramkrishna-js.github.io/learn-cube/guides/finger-tricks/',
  },
  cubeskills: {
    name: 'CubeSkills',
    url: 'https://www.cubeskills.com/blog/improving-turning-speed',
  },
} as const;

export type THandSource = keyof typeof HAND_SOURCES;

/** One way a source says to do a move. */
export type TTechnique = { sources: Array<THandSource>; text: TLocalized<string> };

/**
 * How to do one move. `marks` say where the finger rests (as the first technique describes it);
 * the arrow drawn from each mark is computed from the move itself, so it always shows the real
 * direction, even where a source's wording disagrees. `view` turns the camera for left-hand
 * moves so the left face is visible.
 */
export type TMoveTrick = {
  move: string;
  view?: string;
  marks: Array<TFingerMark>;
  techniques: Array<TTechnique>;
};

const LEFT_VIEW = "y'";

export const MOVE_TRICKS: Array<TMoveTrick> = [
  {
    move: 'R',
    marks: [{ pos: [1, 0, 1], normal: [1, 0, 0], hand: 'right', finger: 'wrist', move: 'R' }],
    techniques: [
      {
        sources: ['ruwix', 'learnCube'],
        text: {
          en: 'Turn the right wrist. Ruwix: thumb on the bottom edge of the right face, the first three fingers on its three top pieces; the left hand holds the rest.',
          vi: 'Xoay cổ tay phải. Ruwix: ngón cái ở mép dưới mặt phải, 3 ngón đầu đặt lên 3 mảnh trên cùng của mặt đó; tay trái giữ phần còn lại.',
        },
      },
      {
        sources: ['cubeskills'],
        text: {
          en: 'Only a subtle tilt of the right hand, no big arm movement.',
          vi: 'Chỉ nghiêng nhẹ tay phải, không vung cả cánh tay.',
        },
      },
      {
        sources: ['zeroplay'],
        text: {
          en: 'Flick with the right index finger, starting on the back-right edge of the right face.',
          vi: 'Búng bằng ngón trỏ phải, bắt đầu từ mép sau-phải của mặt phải.',
        },
      },
    ],
  },
  {
    move: "R'",
    marks: [{ pos: [1, 0, 1], normal: [1, 0, 0], hand: 'right', finger: 'wrist', move: "R'" }],
    techniques: [
      {
        sources: ['ruwix', 'learnCube'],
        text: {
          en: 'Turn the right wrist down. Ruwix: thumb on the front face, the three fingers on the back.',
          vi: 'Xoay cổ tay phải xuống. Ruwix: ngón cái ở mặt trước, 3 ngón ở mặt sau.',
        },
      },
      {
        sources: ['zeroplay'],
        text: {
          en: 'Right thumb pushes the front-right edge down; or the right ring finger hooks the right edge.',
          vi: 'Ngón cái phải đẩy mép trước-phải xuống; hoặc ngón áp út phải móc mép phải.',
        },
      },
    ],
  },
  {
    move: 'U',
    marks: [{ pos: [1, 1, -1], normal: [0, 1, 0], hand: 'right', finger: 'index', move: 'U' }],
    techniques: [
      {
        sources: ['ruwix'],
        text: {
          en: 'Push the top layer with the right index finger. Keep the other fingers off the top layer.',
          vi: 'Đẩy tầng trên bằng ngón trỏ phải. Các ngón khác không chạm tầng trên.',
        },
      },
      {
        sources: ['zeroplay', 'learnCube'],
        text: {
          en: 'The right index finger starts at the back-right of the top layer.',
          vi: 'Ngón trỏ phải bắt đầu ở góc sau-phải của tầng trên.',
        },
      },
    ],
  },
  {
    move: "U'",
    marks: [{ pos: [-1, 1, -1], normal: [0, 1, 0], hand: 'left', finger: 'index', move: "U'" }],
    techniques: [
      {
        sources: ['ruwix', 'zeroplay', 'learnCube'],
        text: {
          en: 'Mirror of U: the left index finger, from the back-left of the top layer.',
          vi: 'Đối xứng của U: ngón trỏ trái, từ góc sau-trái của tầng trên.',
        },
      },
    ],
  },
  {
    move: 'U2',
    marks: [
      { pos: [1, 1, -1], normal: [0, 1, 0], hand: 'right', finger: 'index', move: 'U' },
      { pos: [1, 1, -1], normal: [1, 0, 0], hand: 'right', finger: 'middle', move: 'U' },
    ],
    techniques: [
      {
        sources: ['learnCube'],
        text: {
          en: 'Double flick: right index, then right middle finger, in one quick 1-2.',
          vi: 'Double flick: trỏ phải rồi giữa phải, liền một nhịp 1-2.',
        },
      },
      {
        sources: ['zeroplay'],
        text: {
          en: 'Two flicks with the right index, or right index then left index.',
          vi: 'Búng 2 lần bằng trỏ phải, hoặc trỏ phải rồi trỏ trái.',
        },
      },
      {
        sources: ['cubeskills'],
        text: {
          en: "Learn the left-hand version too (U2' double flick with the left hand) so either hand can do it.",
          vi: "Tập cả bản tay trái (U2' double flick bằng tay trái) để tay nào cũng làm được.",
        },
      },
    ],
  },
  {
    move: 'F',
    marks: [{ pos: [-1, 1, 1], normal: [0, 0, 1], hand: 'left', finger: 'index', move: 'F' }],
    techniques: [
      {
        sources: ['zeroplay'],
        text: {
          en: 'Left index finger from the top-left of the front face; preferred when the right hand is busy. Or the right index from the top-right.',
          vi: 'Ngón trỏ trái từ góc trên-trái mặt trước; nên dùng khi tay phải đang bận. Hoặc trỏ phải từ góc trên-phải.',
        },
      },
    ],
  },
  {
    move: "F'",
    marks: [{ pos: [1, -1, 1], normal: [0, 0, 1], hand: 'right', finger: 'thumb', move: "F'" }],
    techniques: [
      {
        sources: ['zeroplay'],
        text: {
          en: 'Right thumb pushes the front layer up.',
          vi: 'Ngón cái phải đẩy mặt trước lên.',
        },
      },
    ],
  },
  {
    move: 'D',
    marks: [{ pos: [1, -1, -1], normal: [1, 0, 0], hand: 'right', finger: 'ring', move: 'D' }],
    techniques: [
      {
        sources: ['ruwix'],
        text: {
          en: 'Hold the top two layers with the thumb and first two fingers, keep the ring and little fingers behind, and push the bottom layer with a ring finger (either hand).',
          vi: 'Giữ 2 tầng trên bằng ngón cái và 2 ngón đầu, để ngón áp út và út phía sau, rồi đẩy tầng dưới bằng ngón áp út (tay nào cũng được).',
        },
      },
      {
        sources: ['zeroplay'],
        text: {
          en: 'Right ring finger hooks the back-bottom edge.',
          vi: 'Ngón áp út phải móc mép sau-dưới.',
        },
      },
      {
        sources: ['learnCube'],
        text: {
          en: 'Ring finger pushes the bottom layer; it feels weird at first.',
          vi: 'Ngón áp út đẩy tầng dưới; lúc đầu sẽ thấy lạ.',
        },
      },
    ],
  },
  {
    move: "D'",
    view: LEFT_VIEW,
    marks: [{ pos: [-1, -1, -1], normal: [-1, 0, 0], hand: 'left', finger: 'ring', move: "D'" }],
    techniques: [
      {
        sources: ['zeroplay'],
        text: { en: 'Mirror of D: the left ring finger.', vi: 'Đối xứng của D: ngón áp út trái.' },
      },
    ],
  },
  {
    move: 'L',
    view: LEFT_VIEW,
    marks: [{ pos: [-1, 0, 1], normal: [-1, 0, 0], hand: 'left', finger: 'wrist', move: 'L' }],
    techniques: [
      {
        sources: ['ruwix'],
        text: { en: 'Mirror of R with the left wrist.', vi: 'Đối xứng của R bằng cổ tay trái.' },
      },
    ],
  },
  {
    move: "L'",
    view: LEFT_VIEW,
    marks: [{ pos: [-1, 0, 1], normal: [-1, 0, 0], hand: 'left', finger: 'wrist', move: "L'" }],
    techniques: [
      {
        sources: ['ruwix'],
        text: { en: "Mirror of R' with the left wrist.", vi: "Đối xứng của R' bằng cổ tay trái." },
      },
    ],
  },
];

/** Home grip: where each finger rests before any move (two views: right side, left side). */
export const HOME_GRIP: Array<{ view?: string; marks: Array<TFingerMark> }> = [
  {
    marks: [
      { pos: [1, 0, 1], normal: [0, 0, 1], hand: 'right', finger: 'thumb' },
      { pos: [1, 1, -1], normal: [0, 1, 0], hand: 'right', finger: 'index' },
      { pos: [1, 0, -1], normal: [1, 0, 0], hand: 'right', finger: 'middle' },
      { pos: [1, -1, -1], normal: [1, 0, 0], hand: 'right', finger: 'ring' },
      { pos: [-1, 0, 1], normal: [0, 0, 1], hand: 'left', finger: 'thumb' },
      { pos: [-1, 1, -1], normal: [0, 1, 0], hand: 'left', finger: 'index' },
    ],
  },
  {
    view: LEFT_VIEW,
    marks: [
      { pos: [-1, 0, 1], normal: [0, 0, 1], hand: 'left', finger: 'thumb' },
      { pos: [-1, 1, -1], normal: [0, 1, 0], hand: 'left', finger: 'index' },
      { pos: [-1, 0, -1], normal: [-1, 0, 0], hand: 'left', finger: 'middle' },
      { pos: [-1, -1, -1], normal: [-1, 0, 0], hand: 'left', finger: 'ring' },
    ],
  },
];

/** Short sequences that appear in many algorithms; each move uses its card above. */
export const TRIGGERS: Array<{ id: string; name: string; moves: Array<string> }> = [
  { id: 'sexy', name: 'Sexy move', moves: ['R', 'U', "R'", "U'"] },
  { id: 'inverseSexy', name: 'Inverse sexy', moves: ['U', 'R', "U'", "R'"] },
  { id: 'sledgehammer', name: 'Sledgehammer', moves: ["R'", 'F', 'R', "F'"] },
  { id: 'hedgeslammer', name: 'Hedgeslammer', moves: ['F', "R'", "F'", 'R'] },
];
