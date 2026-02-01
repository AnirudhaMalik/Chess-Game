import { WebSocket } from "ws";
import type { Color, Game, GameId, User } from "./types.js";
import { uniqueIdGenerator } from "./utils.js";
import { Chess, type Square } from "chess.js";

export class GameManager {
  private connectedUser: Map<WebSocket, User> = new Map();
  private waitingUser: Set<WebSocket> = new Set();
  private games: Map<GameId, Game> = new Map();

  //Adds user to the connected Users
  addUser(socket: WebSocket) {
    const isExisting = this.connectedUser.has(socket);
    if (isExisting) {
      socket.send(
        JSON.stringify({
          type: "INVALID_INPUT",
          message: "User already exists",
        }),
      );
      return;
    }
    const userId = uniqueIdGenerator(10);
    this.connectedUser.set(socket, {
      id: userId,
      socket: socket,
    });

    socket.send(JSON.stringify({ type: "USER_ADDED" }));
    console.log("user added");
  }

  removeUser(socket: WebSocket) {
    const user = this.connectedUser.get(socket);
    if (!user) {
      socket.send(
        JSON.stringify({
          type: "INVALID_INPUT",
          message: "User does not exist",
        }),
      );

      return;
    }
    this.waitingUser.delete(socket);

    if (!user.gameId) {
      this.connectedUser.delete(socket);
      return;
    }

    const game = this.games.get(user.gameId);
    if (!game) {
      this.connectedUser.delete(socket);
      return;
    }

    const opponent = socket === game.player1 ? game.player2 : game.player1;
    const opponentUser = this.connectedUser.get(opponent);
    if (opponentUser) {
      delete opponentUser.gameId;
    }
    this.games.delete(user.gameId);
    this.connectedUser.delete(socket);
  }

  //Adds user to the initMove and checks if the game can start
  //If waitingUser size < 2 ---> returns
  //If waitingUser size >= 2 ----> calls createGame
  initGame(socket: WebSocket) {
    const isExisting = this.connectedUser.has(socket);
    if (!isExisting) {
      socket.send(
        JSON.stringify({
          type: "INVALID_INPUT",
          message: "User do not exists",
        }),
      );
      return;
    }
    const isWaiting = this.waitingUser.has(socket);
    if (isWaiting) {
      socket.send(
        JSON.stringify({
          type: "INVALID_INPUT",
          message: "User already in queue",
        }),
      );
      return;
    }
    this.waitingUser.add(socket);

    if (this.waitingUser.size < 2) {
      socket.send(
        JSON.stringify({
          type: "WAITING",
          message: "Waiting for another user",
        }),
      );
      return;
    }
    const iterator = this.waitingUser.values();

    const player1 = iterator.next().value;
    const player2 = iterator.next().value;

    if (!player1 || !player2) {
      socket.send(
        JSON.stringify({
          type: "INVALID_INPUT",
          message: "Not enought valid user",
        }),
      );
      return;
    }

    this.waitingUser.delete(player1);
    this.waitingUser.delete(player2);

    this.createGame(player1, player2);
  }

  //Start a game
  //Create a new game with gameId
  //Update the gameId in User
  createGame(player1: WebSocket, player2: WebSocket) {
    const gameId = uniqueIdGenerator(10);
    const chess = new Chess();

    this.games.set(gameId, {
      gameId,
      player1,
      player2,
      currentStatus: "active",
      currentTurn: "white",
      chess: chess,
      timeStarted: true,
      whiteRemainingTime: 600000,
      blackRemainingTime: 600000,
      lastMoveTimestamp: Date.now(),
    });

    const gm = this.games.get(gameId);

    player1.send(
      JSON.stringify({
        type: "GAME_START",
        gameId,
        color: "white",
        fen: chess.fen(),
        whiteRemainingTime: gm?.whiteRemainingTime,
        blackRemainingTime: gm?.blackRemainingTime,
        lastMoveTimeStamp: gm?.lastMoveTimestamp,
        timeStarted: gm?.timeStarted,
      }),
    );
    player2.send(
      JSON.stringify({
        type: "GAME_START",
        gameId,
        color: "black",
        fen: chess.fen(),
        whiteRemainingTime: gm?.whiteRemainingTime,
        blackRemainingTime: gm?.blackRemainingTime,
        lastMoveTimeStamp: gm?.lastMoveTimestamp,
        timeStarted: gm?.timeStarted,
      }),
    );

    const user1 = this.connectedUser.get(player1);
    const user2 = this.connectedUser.get(player2);

    if (user1) user1.gameId = gameId;
    if (user2) user2.gameId = gameId;
    this.startGameInterval(gameId);
  }

  private isValidSquare(square: unknown): square is Square {
    return typeof square === "string" && /^[a-h][1-8]$/.test(square);
  }

  handleMove(socket: WebSocket, from: string, to: string) {
    const user = this.connectedUser.get(socket);
    if (!user || !user.gameId) {
      socket.send(
        JSON.stringify({
          type: "INVALID_INPUT",
          message: "User doesn't exists",
        }),
      );
      return;
    }

    console.log("From:", from);
    console.log("To:", to);

    const game = this.games.get(user?.gameId);
    if (!game || game.currentStatus !== "active") {
      socket.send(
        JSON.stringify({
          type: "INVALID_INPUT",
          message: "Game is not active",
        }),
      );
      return;
    }

    if (game.currentTurn === "white" && socket !== game.player1) {
      socket.send(
        JSON.stringify({ type: "INVALID_INPUT", message: "Not your turn" }),
      );
      return;
    } else if (game.currentTurn === "black" && socket !== game.player2) {
      socket.send(
        JSON.stringify({ type: "INVALID_INPUT", message: "Not your turn" }),
      );
      return;
    }

    if (!this.isValidSquare(from) || !this.isValidSquare(to)) {
      socket.send(
        JSON.stringify({
          type: "INVALID_MOVE",
          reason: "Invalid square format",
        }),
      );
      return;
    }

    if (from === to) {
      socket.send(
        JSON.stringify({
          type: "INVALID_MOVE",
          reason: "Source and destination cannot be same",
        }),
      );
      return;
    }

    const timeElapsed = Date.now() - game.lastMoveTimestamp;
    if (game.currentTurn === "white") {
      game.whiteRemainingTime -= timeElapsed;
    } else {
      game.blackRemainingTime -= timeElapsed;
    }

    if (game.blackRemainingTime <= 0 || game.whiteRemainingTime <= 0) {
      const winner = game.blackRemainingTime <= 0 ? "white" : "black";
      const payLoad = JSON.stringify({
        type: "GAME_OVER",
        message: winner + " won",
      });
      game.player1.send(payLoad);
      game.player2.send(payLoad);
      game.currentStatus = "finished";
    } else {
      let move;
      try {
        move = game.chess.move({ from, to });
      } catch (error) {
        socket.send(
          JSON.stringify({
            type: "INVALID_MOVE",
            reason: "Illegal move",
          }),
        );
        return;
      }

      if (!move) {
        socket.send(
          JSON.stringify({
            type: "INVALID_MOVE",
            reason: "Illegal Move",
          }),
        );
        return;
      }

      game.currentTurn = game.currentTurn === "white" ? "black" : "white";
      game.lastMoveTimestamp = Date.now();

      const payload = JSON.stringify({
        type: "MOVE_MADE",
        from,
        to,
        nextTurn: game.currentTurn,
        fen: game.chess.fen(),
        whiteRemainingTime: game?.whiteRemainingTime,
        blackRemainingTime: game?.blackRemainingTime,
        lastMoveTimeStamp: game?.lastMoveTimestamp,
        timeStarted: game?.timeStarted,
      });

      game.player1.send(payload);
      game.player2.send(payload);
    }

    if (game.chess.isGameOver()) {
      const result = JSON.stringify({
        type: "GAME_OVER",
        reason: game.chess.isCheckmate() ? "checkmate" : "draw",
      });

      game.player1.send(result);
      game.player2.send(result);
      game.currentStatus = "finished";

      const u1 = this.connectedUser.get(game.player1);
      const u2 = this.connectedUser.get(game.player2);

      if (!u1 || !u1.gameId || !u2 || !u2.gameId) {
        socket.send(
          JSON.stringify({
            type: "INVALID_INPUT",
            message: "One or more users do not exist",
          }),
        );

        return;
      }
      this.games.delete(u1.gameId);
      delete u1.gameId;
      delete u2.gameId;
    }
  }

  private startGameInterval = (gameId: GameId) => {
    const interval = setInterval(() => {
      const game = this.games.get(gameId);

      if (!game || game.currentStatus !== "active") {
        clearInterval(interval);
        return;
      }

      const timeElapsed = Date.now() - game.lastMoveTimestamp;
      const currentTime =
        game.currentTurn === "white"
          ? game.whiteRemainingTime - timeElapsed
          : game.blackRemainingTime - timeElapsed;

      if (currentTime <= 0) {
        const winner = game.currentTurn === "white" ? "black" : "white";
        game.player1.send(
          JSON.stringify({
            type: "GAME_OVER",
            winner: winner,
            message: "Time out",
          }),
        );
        game.player2.send(
          JSON.stringify({
            type: "GAME_OVER",
            winner: winner,
            message: "Time out",
          }),
        );
        game.currentStatus = "finished";
        const u1 = this.connectedUser.get(game.player1);
        const u2 = this.connectedUser.get(game.player2);
        if (u1) delete u1.gameId;
        if (u2) delete u2.gameId;
        this.games.delete(gameId);
        clearInterval(interval);
      }
    }, 100);
  };
}
