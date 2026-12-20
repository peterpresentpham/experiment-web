import type { TFingerPose, TViewFace } from 'src/components/rubik/HandView';
import type { TLocalized } from 'src/i18n/define';

/** Pages the finger-trick chapter is based on. */
export const HAND_SOURCES = {
  cubelelo: {
    name: 'Cubelelo',
    url: 'https://www.cubelelo.com/blogs/cubing/finger-tricks-for-faster-solves-pro-techniques-to-learn',
  },
  speedcubeshop: {
    name: 'SpeedCubeShop',
    url: 'https://speedcubeshop.com/a/blog/sub-1-minute-on-3x3',
  },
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

export type TPanel = { view: TViewFace; fingers: Array<TFingerPose> };

/** How to do one move: the main way (drawn) and what the sources say. */
export type TMoveTrick = {
  move: string;
  panel: TPanel;
  how: TLocalized<string>;
  other?: TLocalized<string>;
  sources: Array<THandSource>;
};

// Fingers that hold the cube still while another one works (side views).
const RIGHT_THUMB: TFingerPose = { hand: 'right', finger: 'thumb', at: [1, 0, 1.5], from: 'left' };
const LEFT_THUMB: TFingerPose = { hand: 'left', finger: 'thumb', at: [-1, 0, 1.5], from: 'left' };

/** The wrist turns: the thumb and the three back fingers of that hand move together. */
function wristPanel(hand: 'right' | 'left'): TPanel {
  const x = hand === 'right' ? 1 : -1;
  const [frontSide, backSide] =
    hand === 'right' ? (['left', 'right'] as const) : (['right', 'left'] as const);
  return {
    view: hand,
    fingers: [
      { hand, finger: 'thumb', at: [x, 0, 1.5], from: frontSide, push: true },
      { hand, finger: 'index', at: [x, 1, -1.5], from: backSide, moves: true },
      { hand, finger: 'middle', at: [x, 0, -1.5], from: backSide, push: true },
      { hand, finger: 'ring', at: [x, -1, -1.5], from: backSide, moves: true },
    ],
  };
}

const topThumbs: Array<TFingerPose> = [
  { hand: 'left', finger: 'thumb', at: [-0.9, 1, 1.5], from: 'bottom' },
  { hand: 'right', finger: 'thumb', at: [0.9, 1, 1.5], from: 'bottom' },
];

export const MOVE_TRICKS: Array<TMoveTrick> = [
  {
    move: 'R',
    panel: wristPanel('right'),
    how: {
      en: 'Turn your right wrist so the thumb goes from the front face up to the top. The left hand holds the other two layers still.',
      vi: 'Xoay cổ tay phải để ngón cái đi từ mặt trước lên mặt trên. Tay trái giữ yên hai lớp còn lại.',
    },
    sources: ['speedcubeshop', 'cubelelo', 'learnCube'],
  },
  {
    move: "R'",
    panel: wristPanel('right'),
    how: {
      en: 'The reverse: turn the right wrist so the thumb goes from the front face down to the bottom. After R then R’ the hand is back in the home grip.',
      vi: 'Ngược lại: xoay cổ tay phải để ngón cái đi từ mặt trước xuống mặt dưới. Làm R rồi R’ thì tay trở về đúng cách cầm gốc.',
    },
    sources: ['speedcubeshop', 'ruwix', 'learnCube'],
  },
  {
    move: 'L',
    panel: wristPanel('left'),
    how: {
      en: 'Left wrist, thumb goes from the front face down to the bottom. Note it is the opposite way to R.',
      vi: 'Cổ tay trái, ngón cái đi từ mặt trước xuống mặt dưới. Lưu ý chiều ngược với R.',
    },
    sources: ['ruwix'],
  },
  {
    move: "L'",
    panel: wristPanel('left'),
    how: {
      en: 'Left wrist, thumb goes from the front face up to the top.',
      vi: 'Cổ tay trái, ngón cái đi từ mặt trước lên mặt trên.',
    },
    sources: ['ruwix'],
  },
  {
    move: 'U',
    panel: {
      view: 'top',
      fingers: [
        ...topThumbs,
        { hand: 'right', finger: 'index', at: [0.6, 1, -1.5], from: 'right', push: true },
      ],
    },
    how: {
      en: 'Reach the right index along the back of the top layer and flick it towards your right hand. Only that finger moves.',
      vi: 'Vươn ngón trỏ phải ra mép sau của lớp trên rồi búng về phía tay phải. Chỉ ngón đó cử động.',
    },
    sources: ['speedcubeshop', 'cubelelo', 'ruwix'],
  },
  {
    move: "U'",
    panel: {
      view: 'top',
      fingers: [
        ...topThumbs,
        { hand: 'left', finger: 'index', at: [-0.6, 1, -1.5], from: 'left', push: true },
      ],
    },
    how: {
      en: 'The mirror of U: the left index flicks the back of the top layer towards your left hand.',
      vi: 'Đối xứng của U: ngón trỏ trái búng mép sau lớp trên về phía tay trái.',
    },
    sources: ['speedcubeshop', 'cubelelo', 'ruwix'],
  },
  {
    move: 'U2',
    panel: {
      view: 'top',
      fingers: [
        ...topThumbs,
        { hand: 'right', finger: 'index', at: [0.8, 1, -1.5], from: 'right', push: true },
        { hand: 'right', finger: 'middle', at: [0.1, 1, -2.3], from: 'right', push: true },
      ],
    },
    how: {
      en: 'Two flicks in one beat: the right index first, then the right middle finger straight after it.',
      vi: 'Búng hai cái liền một nhịp: ngón trỏ phải trước, ngón giữa phải theo ngay sau.',
    },
    other: {
      en: 'Learn U2’ with the left index and middle fingers too.',
      vi: 'Tập thêm U2’ bằng ngón trỏ và ngón giữa trái.',
    },
    sources: ['speedcubeshop', 'cubelelo', 'learnCube', 'cubeskills'],
  },
  {
    move: 'F',
    panel: {
      view: 'front',
      fingers: [
        LEFT_THUMB,
        { hand: 'right', finger: 'index', at: [0.9, 1.5, 1.5], from: 'right', push: true },
      ],
    },
    how: {
      en: 'Move the right index onto the top of the top-right corner and push down.',
      vi: 'Đưa ngón trỏ phải lên trên góc trên-phải của mặt trước rồi đẩy xuống.',
    },
    other: {
      en: 'Right after R’ the index is already there, so F costs nothing.',
      vi: 'Ngay sau R’ ngón trỏ đã nằm sẵn ở đó, nên làm F rất tiện.',
    },
    sources: ['speedcubeshop', 'cubelelo', 'zeroplay'],
  },
  {
    move: "F'",
    panel: {
      view: 'front',
      fingers: [
        LEFT_THUMB,
        { hand: 'right', finger: 'thumb', at: [0.9, -1.5, 1.5], from: 'right', push: true },
      ],
    },
    how: {
      en: 'Slide the right thumb down to the bottom-right corner of the front face and push up.',
      vi: 'Trượt ngón cái phải xuống góc dưới-phải của mặt trước rồi đẩy lên.',
    },
    sources: ['speedcubeshop', 'cubelelo', 'zeroplay'],
  },
  {
    move: 'D',
    panel: {
      view: 'back',
      fingers: [
        { hand: 'right', finger: 'middle', at: [1, 0, -1.5], from: 'left' },
        { hand: 'left', finger: 'ring', at: [-0.5, -1, -1.5], from: 'right', push: true },
      ],
    },
    how: {
      en: 'The LEFT ring finger, on the back of the bottom layer, flicks it towards your left hand.',
      vi: 'Ngón áp út TRÁI đặt ở mặt sau lớp dưới, gạt lớp đó về phía tay trái.',
    },
    sources: ['speedcubeshop', 'cubelelo'],
  },
  {
    move: "D'",
    panel: {
      view: 'back',
      fingers: [
        { hand: 'left', finger: 'middle', at: [-1, 0, -1.5], from: 'right' },
        { hand: 'right', finger: 'ring', at: [0.5, -1, -1.5], from: 'left', push: true },
      ],
    },
    how: {
      en: 'The mirror of D: the RIGHT ring finger flicks the bottom layer towards your right hand.',
      vi: 'Đối xứng của D: ngón áp út PHẢI gạt lớp dưới về phía tay phải.',
    },
    sources: ['speedcubeshop', 'cubelelo'],
  },
];

/** The home grip, seen from three sides. */
export const HOME_GRIP: Record<'front' | 'back' | 'top', TPanel> = {
  front: {
    view: 'front',
    fingers: [
      { ...LEFT_THUMB, from: 'left' },
      { ...RIGHT_THUMB, from: 'right' },
    ],
  },
  back: {
    view: 'back',
    fingers: (['index', 'middle', 'ring'] as const).flatMap((finger, row): Array<TFingerPose> => [
      // Seen from behind, the right hand is on the left of the picture.
      { hand: 'right', finger, at: [0.8, 1 - row, -1.5], from: 'left' },
      { hand: 'left', finger, at: [-0.8, 1 - row, -1.5], from: 'right' },
    ]),
  },
  top: {
    view: 'top',
    fingers: [
      ...topThumbs,
      { hand: 'left', finger: 'index', at: [-0.9, 1, -1.5], from: 'left' },
      { hand: 'right', finger: 'index', at: [0.9, 1, -1.5], from: 'right' },
    ],
  },
};

/** Short sequences that appear in many algorithms; each move uses its card above. */
export const TRIGGERS: Array<{ id: string; name: string; moves: Array<string> }> = [
  { id: 'sexy', name: 'Sexy move', moves: ['R', 'U', "R'", "U'"] },
  { id: 'inverseSexy', name: 'Inverse sexy', moves: ['U', 'R', "U'", "R'"] },
  { id: 'sledgehammer', name: 'Sledgehammer', moves: ["R'", 'F', 'R', "F'"] },
  { id: 'hedgeslammer', name: 'Hedgeslammer', moves: ['F', "R'", "F'", 'R'] },
];
