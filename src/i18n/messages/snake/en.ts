import type { TSnakeMessages } from './type';

export const snakeEn: TSnakeMessages = {
  meta: {
    title: 'Snake game: play online free',
    description:
      'Play the classic snake game free in your browser: three speeds, solid or wrap-around walls and best scores.',
  },
  title: 'Snake',
  settings: { speed: 'Speed', walls: 'Walls' },
  speeds: { slow: 'Slow', normal: 'Normal', fast: 'Fast' },
  wallModes: { solid: 'Solid', wrap: 'Wrap around' },
  status: {
    score: (score) => `Score ${score}`,
    best: (score) => `Best ${score}`,
    over: (score) => `Game over with ${score} points.`,
    won: (score) => `You filled the board with ${score} points!`,
    newBest: 'New best score!',
  },
  overlay: {
    ready: 'Press Space, an arrow key or swipe to start',
    readyTouch: 'Swipe on the board or tap the button to start',
    paused: 'Paused',
  },
  actions: { start: 'Start', pause: 'Pause', resume: 'Resume' },
  board: { label: (length, score) => `Snake board: length ${length}, score ${score}` },
  pad: { label: 'Steering pad', up: 'Up', down: 'Down', left: 'Left', right: 'Right' },
  instruction: {
    title: 'How to play Snake',
    rules: [
      'Eat the food to grow and score a point. The snake speeds up as you score.',
      'Running into your own body ends the game.',
      'Solid walls end the game too; with wrap-around walls you come back from the other side.',
      'Fill the whole board to win.',
    ],
    controls: [
      'Steer with the arrow keys or W, A, S, D.',
      'Press Space to start, pause or resume.',
      'On touch screens, swipe on the board or use the on-screen arrows.',
      'Speed and walls can be changed between games.',
    ],
  },
};
