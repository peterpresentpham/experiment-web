import { PriorityQueue } from 'src/structure/PriorityQueue';
import Queue from 'src/structure/Queue';
import {
  TProcessDataObject,
  ProcessMachineEvent,
  TProcessMetrics,
  TProcessMonitor,
  TProcess,
} from 'src/types/process.type';

export interface TProcessContextType {
  interval: number;
  isPaused: boolean;
  counter: number;
  newQueue: PriorityQueue<TProcess> | undefined; // incoming processes
  waitingQueue: Queue<TProcess> | undefined;
  readyQueue: Queue<TProcess> | undefined;
  currentProcess: TProcess | undefined;
  monitorData: Array<TProcessMonitor>;
  metricsData: Record<string, TProcessMetrics>;
}

export type TInitializeProcessEventType = {
  type: ProcessMachineEvent.INITIALIZE;
  processes: TProcessDataObject;
};

type TSetMetadataEventType = {
  type: ProcessMachineEvent.SET_METADATA;
  interval?: number;
};

export type TProcessEventType =
  | TInitializeProcessEventType
  | TSetMetadataEventType
  | { type: ProcessMachineEvent.PAUSE }
  | { type: ProcessMachineEvent.RESUME }
  | { type: ProcessMachineEvent.STEP }
  | { type: ProcessMachineEvent.RESET }
  | { type: ProcessMachineEvent.CLEAR };
