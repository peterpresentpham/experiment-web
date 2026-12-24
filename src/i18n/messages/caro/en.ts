export const caroEn = {
  meta: {
    title: 'Play Caro (Gomoku) online vs computer or friends',
    description:
      'Play caro (Gomoku, five in a row) free in your browser: against the computer from Easy to Hell or online with a friend, with blocked ends and a blind mode.',
  },
  title: 'Caro',
  status: {
    turn: (player: number) => `Player ${player}'s turn`,
    win: (player: number) => `Player ${player} wins`,
    draw: "It's a draw",
    yourTurn: 'Your turn',
    opponentTurn: "Opponent's turn",
    youWin: 'You win',
    opponentWins: 'Opponent wins',
    machineThinking: 'Machine is thinking…',
    machineWins: 'Machine wins',
    machineBroken: 'The machine could not move. Reload the page to play on.',
    reload: 'Reload',
    // Shown next to the side's piece in the header; the full sentences above are announced.
    short: {
      you: 'You',
      opponent: 'Opponent',
      machine: 'Thinking…',
      player: (player: number) => `Player ${player}`,
    },
  },
  blindErrors: (player: number) => `Player ${player} errors`,
  mode: {
    machine: 'vs Machine',
    offline: 'Two players',
    online: 'Online',
    notConnected: 'Not connected',
    label: 'Mode',
    changeAction: 'Change',
    change: (summary: string) => `Game settings: ${summary}. Change settings`,
    rules: { blockOpponent: 'Blocked ends', 'non-blockOpponent': 'Free' },
  },
  cell: (row: number, column: number, piece?: string) =>
    `Row ${row}, column ${column}${piece ? `: ${piece}` : ''}`,
  config: {
    title: 'Caro config',
    playMode: 'Play mode',
    offline: 'Offline',
    online: 'Online',
    machine: 'Machine',
    onlineHint: {
      before: 'When online mode is on, the connection icon',
      middle: '(right next to the settings icon',
      after:
        ') is shown. Follow its instructions to connect with your friend. Press the save button to confirm the changes.',
    },
    gameType: 'Game type',
    normal: 'Normal',
    blind: 'Blind',
    override: 'Override',
    maxErrors: 'Maximum number of errors',
    maxErrorsHint: 'The maximum number of errors a player can make in blind mode',
    winType: 'Win type',
    blockByOpponent: 'Blocked by opponent',
    notBlockByOpponent: 'Not blocked by opponent',
    pieces: 'Pieces',
    pieceStyles: {
      classic: 'Classic X and O',
      lines: 'Thin X and O',
      stones: 'Stones',
      sky: 'Sun and moon',
      elements: 'Fire and water',
      pets: 'Cat and dog',
      hearts: 'Heart and star',
    },
    board: 'Caro board',
    machineLevel: 'Machine level',
    levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard', hell: 'Hell' },
    hellHint: {
      engine:
        'The strongest level: a tournament-style caro engine running in your browser, which also remembers the moves that lost it a game.',
      missing: 'The engine could not start in this browser, so this level plays like Hard for now.',
      report:
        'Games at this level are saved anonymously (moves only) to make the machine stronger.',
    },
    engines: {
      loading: 'Loading engine…',
      loadingRapfi: 'Loading Rapfi…',
      rapfi: 'Rapfi',
      tengen: 'Tengen',
      none: 'No engine',
      detail: {
        loading: 'The engines are loading.',
        loadingRapfi: 'Tengen plays until Rapfi (the stronger engine) has loaded.',
        rapfi: 'The machine plays with Rapfi, the strongest engine.',
        tengen: 'Rapfi cannot run in this browser, so the machine plays with Tengen.',
        none: 'No engine can run in this browser, so this level plays like Hard.',
      },
    },
    firstMove: 'First move',
    firstMoveYou: 'You',
    firstMoveMachine: 'Machine',
    memory: 'Machine memory',
    memoryCount: (count: number) =>
      count == 0
        ? 'No lessons yet: the machine learns from its losses and from games it nearly lost, and plays the lessons on the Hard and Hell levels.'
        : `Learned from its losses and close calls: ${count} ${count == 1 ? 'position' : 'positions'} it now plays differently.`,
    memoryLearning: 'Analysing the last game…',
    clearMemory: 'Clear memory',
  },
  learning: {
    cleared: 'The machine forgot everything it learned.',
  },
  connection: {
    trigger: 'Connection',
    title: 'Caro peer-to-peer connection',
    host: 'Host',
    guest: 'Guest',
    disconnect: 'Disconnect',
    roleLabel: { host: 'host', guest: 'guest' },
    youAre: 'You are the',
    youConnected: 'You are connected as the',
    youConnecting: 'You are connecting as the',
    roomCode: 'Room code',
    creatingRoom: 'Creating room...',
    connect: 'Connect',
    copyInvite: 'Copy invite link',
    inviteCopied: 'Invite link copied',
    invite: {
      title: 'Caro invitation',
      text: (code: string) =>
        `Join room ${code} to play online? A new game replaces the one in progress on this device.`,
      join: 'Join',
      waiting: 'Joining the room…',
    },
    join: 'Join',
    notReady: 'Signaling is not ready, please try again',
    friendJoined: 'Your friend joined the room',
    friendLeft: 'Your friend left the room',
    roomErrors: {
      'Room not found or expired': 'Room not found or expired',
      'Room is already full': 'Room is already full',
    },
    greeting: 'Hello',
    newMessage: 'New message!',
    syncBoard: (size: number) => `Board size set to ${size}x${size}`,
    syncGameType: (gameType: string, isOverride: boolean) =>
      `Game type set to ${gameType} ${isOverride ? 'with' : 'without'} override`,
    opponentUndo: 'Your opponent undid the last moves',
    decodeError: 'Could not read the message from your opponent',
    closed: 'Connection closed',
  },
  messenger: {
    trigger: 'Message',
    title: 'Messenger',
    you: 'you',
    friend: 'friend',
    placeholder: 'Enter your message',
    send: 'Send message',
  },
  replay: {
    title: 'Replay',
    open: 'Replay the game',
    first: 'First move',
    previous: 'Previous move',
    next: 'Next move',
    last: 'Last move',
    close: 'Close the replay',
    move: (count: number, total: number) => `Move ${count} of ${total}`,
  },
  instruction: {
    title: 'Caro instructions',
    howToPlay: '1. How to play?',
    howToPlayText:
      'Your goal is to make five pieces of the same color in a vertical, horizontal or diagonal line. Player 1 takes the first move. After the first game is over, the winner takes the first move.',
    setting: '2. Settings',
    settingBefore: 'Click on the icon',
    settingAfter:
      'to open the config dialog, where you can change how the caro board works. When you press the save button, your changes are applied and a new game starts.',
    playMode: '3. Play mode',
    playModeIntro: 'This game has three modes:',
    modes: { offline: 'offline', online: 'online', machine: 'machine' },
    and: 'and',
    playModeText:
      'You and your friend can play on one device in offline play mode. In machine play mode, you play against the computer, which runs entirely in your browser. Choose its level (easy, medium or hard) and who moves first in the config dialog; override mode is not available against the machine.',
    onlineBefore: 'In online play mode, you and your friend connect to each other peer-to-peer (',
    onlineAfter:
      '). One of you is the host and the other is the guest. The host creates the connection and gets a short room code; the guest enters that room code to join. The app exchanges the connection info in the background, so you only need to share the short room code with your friend (via any chat app). Once connected, you can start playing and chatting with each other.',
    online: '4. Online play mode',
    onlineText:
      'The host, as player 1, controls the configuration and takes the first move. When the connection is established, the configuration is synced to the guest. After the first game is over, the right to control the configuration and play the first move passes to the winner.',
    gameType: '5. Game type',
    gameTypeIntro: 'This game supports two game types:',
    types: { normal: 'normal', blind: 'blind' },
    normalText:
      'The normal type is the traditional caro game, where two players take turns until one of them wins.',
    blindText:
      'In the blind type, only the latest move is shown on the board; the others are hidden, and players must rely on their memory. If a player makes more than a set number of mistakes (trying to play on a cell that is already taken), the game is over and the other player wins.',
    overrideText:
      'You can enable override mode. In this mode, you can play on a cell the opponent has already taken.',
  },
};

export type TCaroMessages = typeof caroEn;
