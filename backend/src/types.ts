import { WebSocket } from "ws";

export type UserId = string;
export type GameId = string;

export interface Game {
  id: GameId;
  player1: UserId;
  player2: UserId;
  gameStatus: "waiting" | "active" | "finished";
  currentState: "";
}

export interface User {
  id: UserId;
  socket: WebSocket;
  gameId?: GameId;
}
