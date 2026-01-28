export interface GamePayload {
  gameId: string;
  color: "black" | "white";
  fen: string;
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
