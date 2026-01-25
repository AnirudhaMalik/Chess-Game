import { WebSocket } from "ws";
import { Chess } from "chess.js";

export type UserId = string;
export type GameId = string;
export type Color = "black" | "white";
export type Status = "waiting" | "active" | "finished";

export interface Game {
  id: GameId;
  player1: WebSocket;
  player2: WebSocket;
  player1Color: Color;
  player2Color: Color;
  gameStatus: Status;
  chess: Chess;
  currentTimeStamp?: Date;
  currentTurn?: Color;
}

export interface User {
  id: UserId;
  socket: WebSocket;
  gameId?: GameId;
}

export interface Player {
  id: WebSocket;
  gameId: GameId;
  color: Color;
}
