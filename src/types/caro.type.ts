export type TTurn = 0 | 1;
export type TRole = 'host' | 'guest';
export type TConnection = 'init' | 'connecting' | 'connected';
export type TPlayMode = 'offline' | 'online' | 'machine';
/** `hell` is the self-learning neural network level; see src/services/caro-hell. */
export type TCaroMachineLevel = 'easy' | 'medium' | 'hard' | 'hell';
export type TCaroGame = 'normal' | 'blind';
export type TCaroWinMode = 'blockOpponent' | 'non-blockOpponent';
export type TCaroSizeBoard = 3 | 10 | 15 | 20;
/** How the two players' pieces are drawn; a display choice of this device only. */
export type TCaroPieceStyle =
  'classic' | 'lines' | 'stones' | 'sky' | 'elements' | 'pets' | 'hearts';
export type TChat = 'yourChat' | 'friendChat';
export type TCaroEngineLoad = 'loading' | 'ready' | 'failed';
/** The hell level's engines in the machine worker: Tengen plays until Rapfi is ready. */
export type TCaroHellEngines = { rapfi: TCaroEngineLoad; tengen: TCaroEngineLoad };

export type TCaroWin = 'leftDiagonal' | 'rightDiagonal' | 'vertical' | 'horizontal';

export type TWinState = {
  winMode: Array<TCaroWin>;
  locations: {
    [location: number]: Partial<{ [type in TCaroWin]: boolean }>;
  };
};

export type TCaroMessage = 'chat' | 'move' | 'newGame' | 'undo' | 'sync';
