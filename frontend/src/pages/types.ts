export type Color = "white" | "black";

export interface GamePayload {
  gameId: string;
  color: Color;
  fen: string;
  whiteRemainingTime: number;
  blackRemainingTime: number;
  timeStarted: number;
  lastMoveTimestamp: number;
  currentTurn: Color;
}

export interface Values {
  startGame: () => void;
  isWaiting: boolean;
  position: string;
  invalidInput: string;
  gamePayload: GamePayload | null;
  turn: Color;
  handleMove: (sourceSquare: string, targetSquare: string) => void;
  gameHistory: Array<string>;
}

export type TimerProps = {
  color: Color;
  activeTurn: Color;
};

export type TimerArg = {
  color: Color;
  opponentColor: Color;
};
