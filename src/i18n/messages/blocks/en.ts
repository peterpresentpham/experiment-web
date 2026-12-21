import type { TBlocksMessages } from './type';

export const blocksEn: TBlocksMessages = {
  meta: {
    title: 'Falling blocks: play online free',
    description:
      'Play a falling blocks game free in your browser: stack the pieces to clear lines, with a hold slot, a landing preview and rising speed.',
  },
  title: 'Falling Blocks',
  status: {
    score: (score) => `Score ${score}`,
    lines: (lines) => `Lines ${lines}`,
    level: (level) => `Level ${level}`,
    best: (score) => `Best ${score}`,
    over: (score) => `Game over with ${score} points.`,
    newBest: 'New best score!',
  },
  overlay: { ready: 'Press Space to start', paused: 'Paused', over: 'Game over' },
  actions: { start: 'Start', pause: 'Pause', resume: 'Resume' },
  board: { label: (lines, score) => `Board: ${lines} lines cleared, score ${score}` },
  preview: {
    hold: 'Hold',
    next: 'Next',
    holdLabel: (kind) => (kind ? `Held piece: ${kind}` : 'No held piece'),
    nextLabel: (kinds) => `Next pieces: ${kinds.join(', ')}`,
  },
  pad: {
    label: 'Game controls',
    left: 'Move left',
    right: 'Move right',
    down: 'Move down',
    rotate: 'Rotate',
    drop: 'Drop',
    hold: 'Hold piece',
  },
  instruction: {
    title: 'How to play Falling Blocks',
    rules: [
      'Move and rotate the falling pieces to fill whole rows, which are then cleared.',
      'Clearing several rows at once scores much more.',
      'Every 10 rows raise the level, and pieces fall faster.',
      'The game ends when the stack reaches the top.',
      'You can set one piece aside and swap it back later, once per falling piece.',
    ],
    controls: [
      'Left and right arrows (or A, D) move; down (or S) falls faster.',
      'Up arrow, W or X rotates clockwise; Z rotates the other way.',
      'Space drops the piece at once; C holds it.',
      'P or Escape pauses.',
      'On touch screens, use the on-screen buttons.',
    ],
  },
};
