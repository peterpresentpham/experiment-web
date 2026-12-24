import {
  ProcessStatusType,
  SchedulerModeType,
  TProcessDisplayMode,
  TProcessStoreStatus,
} from 'src/types/process.type';

export type TProcessMessages = {
  meta: { title: string; description: string };
  schedulers: Record<SchedulerModeType, string>;
  processStatus: Record<ProcessStatusType, string>;
  storeStatus: Record<TProcessStoreStatus, string>;
  title: string;
  run: string;
  rerun: string;
  pause: string;
  resume: string;
  step: string;
  speed: string;
  view: string;
  views: Record<TProcessDisplayMode, string>;
  empty: string;
  emptyHint: string;
  import: string;
  export: string;
  reset: string;
  data: {
    trigger: string;
    title: string;
    processes: string;
    addProcess: string;
    clearAll: string;
    saveChanges: string;
    arrivalTime: string;
    executionTime: string;
    addBlockTask: string;
    start: string;
    duration: string;
    deleteProcess: string;
    deleteBlockTask: string;
    errors: { arrivalMin: string; executionMin: string; executionMax: string };
  };
  importDialog: {
    title: string;
    upload: string;
    alternative: string;
    quickStart: string;
    loadExample: string;
    loadExampleHint: string;
    template: string;
    invalidJson: string;
  };
  settings: {
    open: string;
    title: string;
    scheduler: string;
    maxBlockTasks: string;
  };
  metrics: {
    trigger: string;
    title: string;
    avgTurnaround: string;
    avgWaiting: string;
    avgResponse: string;
    turnaround: string;
    waiting: string;
    response: string;
    empty: string;
  };
  queues: {
    incoming: string;
    ready: string;
    waiting: string;
    terminated: string;
    noIncoming: string;
    emptyQueue: string;
    noWaiting: string;
    noTerminated: string;
  };
  core: { title: (mode: string) => string; active: string; idle: string };
  item: {
    priority: (value: number) => string;
    waiting: (value: number) => string;
    arrival: string;
    start: string;
    end: string;
    cpu: string;
    nextTask: string;
    blockedTasks: (count: number) => string;
    task: (index: number) => string;
  };
  chart: {
    empty: string;
    title: string;
    time: string;
    status: string;
    running: string;
    blocked: string;
  };
};
