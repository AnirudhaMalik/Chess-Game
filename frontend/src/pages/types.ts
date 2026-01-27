import type { ReactNode } from "react";

export interface onPieceDropProps {
  sourceSquare: string;
  targetSquare: string | null;
}

export interface GamePayload {
  type: string;
  gameId: string;
  color: string;
  fen: string;
}

export interface WebSocketContextType {
  wsRef: React.RefObject<WebSocket | null>;
  handleGettingStarted: () => void;
  gamePayload: GamePayload | null;
  position: string;
  turn: string;
}

export interface WebSocketProviderProps {
  children: ReactNode;
}

export type Turn = "white" | "black" | "w" | "b";
