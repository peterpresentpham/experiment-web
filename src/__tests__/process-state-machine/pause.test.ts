import { processMachine } from 'src/state-machine/process.state-machine';
import { useProcessStore } from 'src/states/process.state';
import { ProcessMachineEvent, ProcessMachineStateType } from 'src/types/process.type';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createActor } from 'xstate';
import { initialProcesses } from './fake-data';

const INTERVAL = 100;

function run() {
  const processes = structuredClone(initialProcesses);
  useProcessStore.setState({ processes, interval: INTERVAL });
  const actor = createActor(processMachine).start();
  actor.send({ type: ProcessMachineEvent.INITIALIZE, processes });
  return actor;
}

/** The time slices run so far, over all processes. */
const progress = () =>
  Object.values(useProcessStore.getState().processes).reduce((sum, p) => sum + p.runtime, 0);

describe('pausing the process simulator', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('stands still while paused, runs one slice per step and goes on when resumed', () => {
    const actor = run();
    vi.advanceTimersByTime(INTERVAL * 3);
    actor.send({ type: ProcessMachineEvent.PAUSE });
    expect(actor.getSnapshot().value).toBe(ProcessMachineStateType.PAUSED);
    expect(useProcessStore.getState().status).toBe('pause');
    const paused = progress();
    vi.advanceTimersByTime(60_000);
    expect(progress()).toBe(paused);

    actor.send({ type: ProcessMachineEvent.STEP });
    expect(actor.getSnapshot().value).toBe(ProcessMachineStateType.PAUSED);
    const stepped = progress();
    expect(stepped).toBeGreaterThan(paused);
    vi.advanceTimersByTime(60_000);
    expect(progress()).toBe(stepped);

    actor.send({ type: ProcessMachineEvent.RESUME });
    vi.advanceTimersByTime(60_000);
    expect(progress()).toBeGreaterThan(stepped);
  });
});
