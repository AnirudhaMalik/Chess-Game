import type { Chess } from "chess.js";
import { WebSocket } from "ws";

export type UserId = string;
export type GameId = string;
export type Status = "active" | "finished";
export type Color = "white" | "black";

export interface User {
  id: UserId;
  socket: WebSocket;
  gameId?: GameId;
}

export interface Game {
  gameId: GameId;
  player1: WebSocket;
  player2: WebSocket;
  currentStatus: Status;
  currentTurn: Color;
  chess: Chess;
  whiteRemainingTime:number,
  blackRemainingTime:number,
  lastMoveTimestamp: number,
  timeStarted:boolean,
}


