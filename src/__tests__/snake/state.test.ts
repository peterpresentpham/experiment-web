// @vitest-environment jsdom
import { bestScoreKey, useSnakeStore } from 'src/states/snake.state';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Node ships its own half-working `localStorage` global that shadows jsdom's; the persisted store
// needs a working one before it is created.
const storage = vi.hoisted(() => {
  const data = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
      removeItem: (key: string) => void data.delete(key),
    },
  });
  return data;
});

const store = () => useSnakeStore.getState();

/** Puts food right in front of the head. */
function feed() {
  const { game } = store();
  const head = game.snake[0];
  useSnakeStore.setState({ game: { ...game, food: { x: head.x + 1, y: head.y } } });
}

beforeEach(() => {
  useSnakeStore.setState({ speed: 'normal', wallMode: 'solid', bestScores: {} });
  store().fn.reset();
});

describe('snake store', () => {
  it('goes from ready to playing, paused and back', () => {
    expect(store().status).toBe('ready');
    store().fn.toggle();
    expect(store().status).toBe('playing');
    store().fn.toggle();
    expect(store().status).toBe('paused');
    store().fn.turn('up');
    expect(store().game.turns).toEqual([]);
    store().fn.toggle();
    expect(store().status).toBe('playing');
  });

  it('starts on a turn, but not on reversing', () => {
    store().fn.turn('left');
    expect(store().status).toBe('ready');
    store().fn.turn('up');
    expect(store().status).toBe('playing');
    expect(store().game.turns).toEqual(['up']);
  });

  it('does not tick unless playing', () => {
    const { game } = store();
    store().fn.tick();
    expect(store().game).toBe(game);
  });

  it('ends the game on a wall and sets up the next one', () => {
    store().fn.toggle();
    for (let i = 0; i < 30; i++) store().fn.tick();
    expect(store().status).toBe('over');
    store().fn.toggle();
    expect(store().status).toBe('ready');
    expect(store().game.outcome).toBe('running');
  });

  it('records the best score per configuration', () => {
    store().fn.toggle();
    feed();
    store().fn.tick();
    expect(store().bestScores[bestScoreKey('normal', 'solid')]).toBe(1);
    expect(store().isNewBest).toBe(true);
    expect(store().bestScores[bestScoreKey('fast', 'solid')]).toBeUndefined();
  });

  it('locks the settings during a game', () => {
    store().fn.toggle();
    store().fn.setSpeed('fast');
    store().fn.setWallMode('wrap');
    expect(store().speed).toBe('normal');
    expect(store().wallMode).toBe('solid');
    store().fn.reset();
    store().fn.setWallMode('wrap');
    expect(store().game.wallMode).toBe('wrap');
  });

  it('starts a restored board with the saved wall mode', () => {
    useSnakeStore.setState({ wallMode: 'wrap' });
    store().fn.toggle();
    expect(store().game.wallMode).toBe('wrap');
  });

  it('saves only the settings and records', () => {
    store().fn.setSpeed('slow');
    const saved = JSON.parse(storage.get('experiment.snake') ?? '{}');
    expect(Object.keys(saved.state).sort()).toEqual(['bestScores', 'speed', 'wallMode']);
  });
});
