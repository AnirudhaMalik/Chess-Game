export interface GamePayload {
  gameId: string;
  color: "black" | "white";
  fen: string;
  whiteRemainingTime: number;
  blackRemainingTime: number;
  timeStarted: number;
  lastMoveTimestamp: number;
  currentTurn: "black" | "white";
}

export interface Values {
  startGame: () => void;
  isWaiting: Boolean;
  position: string;
  invalidInput: string;
  gamePayload: GamePayload | null;
  turn: string;
  handleMove: (sourceSquare: string, targetSquare: string) => void;
}

export type TimerProps = {
  color: 'white' | 'black'
}

export type TimerArg = {
  color: 'white' | 'black',
  opponentColor: 'white' | 'black'
}