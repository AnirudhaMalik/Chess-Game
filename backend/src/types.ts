import { WebSocket } from "ws";

export type UserId = string;
export type GameId = string;

export interface Game {
  id: GameId;
  player1: WebSocket;
  player2: WebSocket;
  gameStatus: "waiting" | "active" | "finished";
  currentState?: "";
  currentTimeStamp?: Date;
  currentTurn?: "black" | "white";
}

export interface User {
  id: UserId;
  socket: WebSocket;
  gameId?: GameId;
}
