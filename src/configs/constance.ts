import { SchedulerModeType } from 'src/types/process.type';

// The name shown in the header and on the home page.
export const APP_NAME = 'Experiment Web';
export const MAX_CARO_BOARD_SIZE = 50;
// Smallest caro cell (px) that is still easy to tap; a board that would need smaller cells scrolls.
export const MIN_CARO_CELL_SIZE = 28;

// The game-signaling server (src/server/signaling.mjs) always runs as its own
// process (`yarn signal`), separate from the Next.js app — this must point to it.
// See README "Caro real-time server".
export const GAME_SIGNAL_URL = process.env.NEXT_PUBLIC_GAME_SIGNAL_URL || '';

export enum DIALOG_KEY {
  caroConfigDialog = 'caroConfigDialog',
  caroConnectionDialog = 'caroConnectionDialog',
  caroInstructionDialog = 'caroInstructionDialog',
  pikachuConfigDialog = 'pikachuConfigDialog',
  pikachuInstructionDialog = 'pikachuInstructionDialog',
  sudokuInstructionDialog = 'sudokuInstructionDialog',
  sudokuStatsDialog = 'sudokuStatsDialog',
  snakeInstructionDialog = 'snakeInstructionDialog',
  blocksInstructionDialog = 'blocksInstructionDialog',
  changeBoardConfirmDialog = 'changeBoardConfirmDialog',
  globalConfigDialog = 'globalConfigDialog',
}

export const ProcessSchedulerConfigs: Record<
  SchedulerModeType,
  { id: SchedulerModeType; coming?: boolean }
> = {
  [SchedulerModeType.FIFO]: { id: SchedulerModeType.FIFO },
  [SchedulerModeType.SJF]: { id: SchedulerModeType.SJF, coming: true },
  [SchedulerModeType.ROUND_ROBIN]: { id: SchedulerModeType.ROUND_ROBIN },
  [SchedulerModeType.MLFQ]: { id: SchedulerModeType.MLFQ, coming: true },
};

export const SITE_URL = 'https://experiment.peter-present.xyz';
export const GTM_ID = 'GTM-W3M57J7H';
