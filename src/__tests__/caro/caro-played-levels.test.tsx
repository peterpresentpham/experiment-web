// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TCaroMachineLevel } from 'src/types/caro.type';

const report = vi.hoisted(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  });
  return vi.fn();
});
const posted = vi.hoisted(() => vi.fn());
vi.mock('src/services/caro-game-report/report', () => ({
  reportCaroGame: report,
  caroDeviceInfo: () => ({ device: 'desktop', threads: 4 }),
}));
vi.mock('src/services/caro-machine/worker-client', () => ({
  createMachineWorker: () => ({ terminate() {} }),
  postToMachine: posted,
}));

const { default: useCaroLearning } = await import('src/hooks/useCaroLearning');
const { useCaroStore } = await import('src/states/caro.state');
const { createTimingLog } = await import('src/services/caro-game-report/timing-log');

// The first player wins with five on the top row; the machine answers on the third row.
const MOVES = [0, 40, 1, 42, 2, 44, 3, 46, 4];
const setLevel = (machineLevel: TCaroMachineLevel) =>
  useCaroStore.getState().fn.setMetadata({ machineLevel });
const play = (moves: Array<number>) => moves.forEach(useCaroStore.getState().fn.move);
function finish() {
  const timingRef = { current: createTimingLog() };
  return renderHook(() => useCaroLearning({ isFinished: true, timingRef }));
}
const learned = () => posted.mock.calls.filter(([, message]) => message.type == 'learn');

describe('which games are reported and studied', () => {
  beforeEach(() => {
    report.mockClear();
    posted.mockClear();
    const { fn } = useCaroStore.getState();
    fn.setMetadata({ playMode: 'machine', machineTurn: 1, size: 20, winMode: 'non-blockOpponent' });
    fn.reset(0);
    setLevel('hell');
  });

  it('reports and studies a game played entirely at hell', () => {
    play(MOVES);
    finish();
    expect(report).toHaveBeenCalledTimes(1);
    expect(learned()).toHaveLength(1);
  });

  it('ignores a game won on easy when the level is switched to hell afterwards', () => {
    setLevel('easy');
    play(MOVES);
    act(() => setLevel('hell'));
    finish();
    expect(report).not.toHaveBeenCalled();
    expect(learned()).toHaveLength(0);
  });

  it('ignores a game that switched from easy to hell midway', () => {
    setLevel('easy');
    play(MOVES.slice(0, 4));
    setLevel('hell');
    play(MOVES.slice(4));
    finish();
    expect(report).not.toHaveBeenCalled();
    expect(learned()).toHaveLength(0);
  });

  it('studies but does not report a game with moves by hard', () => {
    setLevel('hard');
    play(MOVES.slice(0, 4));
    setLevel('hell');
    play(MOVES.slice(4));
    finish();
    expect(report).not.toHaveBeenCalled();
    expect(learned()).toHaveLength(1);
    expect(learned()[0][1].level).toBe('hard');
  });

  it('forgets the level of a move that was taken back', () => {
    setLevel('easy');
    play(MOVES.slice(0, 2));
    useCaroStore.getState().fn.undo();
    setLevel('hell');
    play(MOVES);
    finish();
    expect(report).toHaveBeenCalledTimes(1);
  });

  it('ignores a game saved before levels were recorded', () => {
    play(MOVES);
    useCaroStore.setState({ machineMoveLevels: {} });
    finish();
    expect(report).not.toHaveBeenCalled();
    expect(learned()).toHaveLength(0);
  });
});
