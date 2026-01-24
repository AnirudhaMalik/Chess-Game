import { WebSocket } from "ws";
import type { User, UserId, Game, GameId } from "./types.js";
import { uniqueIdGenerator } from "./utils.js";

export class GameManager {
  //All connected Users === UserId -> User
  private connectedUsers: Map<UserId, User> = new Map();
  //All pending Users === [user1, user2,user3]
  private pendingUser: UserId[] = [];
  //Tracks all the games currently being played
  private games: Map<GameId, Game> = new Map();

  //Add user to the connectedUsers and pending users
  addUser(socket: WebSocket) {
    const userId = uniqueIdGenerator(10);

    this.connectedUsers.set(userId, {
      id: userId,
      socket: socket,
    });

    console.log("User added to the connected Users");
    this.pendingUser.push(userId);
    console.log("User added to the pending Users");

    //Checks if the player can play the match or should wait
    if (this.pendingUser.length < 2) return;

    const player1 = this.pendingUser.shift()!;
    const player2 = this.pendingUser.shift()!;

    console.log('Create Game called')
    this.createGame(player1, player2);
  }

  //Remove Users from connectedUsers and pending users
  removeUser(userId: UserId) {
    this.connectedUsers.delete(userId);
    this.pendingUser = this.pendingUser.filter((x) => x !== userId);
  }

  createGame(player1: UserId, player2: UserId) {
    const gameId = uniqueIdGenerator(10);

    const game: Game = {
      id: gameId,
      player1: player1,
      player2: player2,
      gameStatus: "active",
      currentState: "",
    };

    this.games.set(gameId, game);
    console.log("New Game created");

    const user1 = this.connectedUsers.get(player1);
    const user2 = this.connectedUsers.get(player2);

    if (user1) user1.gameId = gameId;
    if (user2) user2.gameId = gameId;
    console.log("User gameId updated");
  }

  handleMove() {}
}
