import { WebSocket } from "ws";
import type { User, UserId, Game, GameId } from "./types.js";
import { uniqueIdGenerator } from "./utils.js";

export class GameManager {
  //All connected Users === UserId -> User
  private connectedUsers: Map<WebSocket, User> = new Map();
  //All pending Users === [user1, user2,user3]
  private pendingUser: Set<WebSocket> = new Set();
  //Tracks all the games currently being played
  private games: Map<GameId, Game> = new Map();

  //Add user to the connectedUsers and pending users
  addUser(socket: WebSocket) {
    const isPresent = this.connectedUsers.has(socket);
    if (isPresent) {
      console.log("User already exists");
      return;
    }

    const userId = uniqueIdGenerator(10);

    this.connectedUsers.set(socket, {
      id: userId,
      socket: socket,
    });

    console.log("User added to the connected Users");
    this.pendingUser.add(socket);
    console.log("User added to the pending Users");
  }

  //Remove Users from connectedUsers and pending users
  removeUser(socket: WebSocket) {
    const user = this.connectedUsers.get(socket);
    if (!user) {
      console.log("No user found");
      return;
    }
    this.pendingUser.delete(socket);

    if (!user.gameId) {
      this.connectedUsers.delete(socket);
      return;
    }
    const game = this.games.get(user.gameId);
    if (!game) {
      this.connectedUsers.delete(socket);
      return;
    }
    const opponent = socket === game.player1 ? game.player2 : game.player1;

    const opponentUser = this.connectedUsers.get(opponent);

    if (opponentUser) {
      delete opponentUser.gameId
    }
    this.games.delete(user.gameId);
    this.connectedUsers.delete(socket);
  }

  initGame(socket: WebSocket) {
    const isPresent = this.connectedUsers.has(socket);
    if (!isPresent) {
      console.log("User is not present");
      return;
    }
    const isPending = this.pendingUser.has(socket);
    if (!isPending) {
      console.log("User not in pending queue");
      return;
    }
    //Checks if the player can play the match or should wait
    if (this.pendingUser.size < 2) return;

    const iterator = this.pendingUser.values();

    const player1 = iterator.next().value;
    const player2 = iterator.next().value;

    if (!player1 || !player2) {
      console.log("Not enough valid players");
      return;
    }

    this.pendingUser.delete(player1);
    this.pendingUser.delete(player2);

    console.log("Create Game called");
    this.createGame(player1, player2);
  }

  createGame(player1: WebSocket, player2: WebSocket) {
    const gameId = uniqueIdGenerator(10);

    const game: Game = {
      id: gameId,
      player1: player1,
      player2: player2,
      player1Color: "white",
      player2Color: "black",
      gameStatus: "active",
      currentState: "",
    };

    this.games.set(gameId, game);
    console.log("New Game created");
    player1.send(
      JSON.stringify({
        type: "GAME_START",
        gameId,
        color: "white",
      }),
    );
    player2.send(
      JSON.stringify({
        type: "GAME_START",
        gameId,
        color: "black",
      }),
    );

    const user1 = this.connectedUsers.get(player1);
    const user2 = this.connectedUsers.get(player2);

    if (user1) user1.gameId = gameId;
    if (user2) user2.gameId = gameId;
    console.log("User gameId updated");
  }

  handleMove() {}
}
