import { WebSocketServer } from "ws";
import { GameManager } from "./gameManager.js";

const wss = new WebSocketServer({ port: 8080 });

const gameManager = new GameManager();

wss.on("connection", function connection(socket) {
  console.log("New Client connected");
  socket.on("error", function err(error) {
    console.log(error.message);
  });

  socket.on("message", function message(data) {
    const msg = JSON.parse(data.toString());

    switch (msg.type) {
      case "ADD_USER":
        gameManager.addUser(socket);
        break;

      case "INIT_GAME":
        gameManager.initGame(socket);
        break;

      case "MAKE_MOVE":
        const { from, to } = msg;
        if (!from || !to) {
          socket.send(
            JSON.stringify({
              type: "ERROR",
              message: "Missing move coordinates",
            }),
          );
          return;
        }
        gameManager.handleMove(socket, from, to);
        break;

      default:
        socket.send(
          JSON.stringify({
            type: "ERROR",
            message: "Unknown message type",
          }),
        );
    }
  });
});
