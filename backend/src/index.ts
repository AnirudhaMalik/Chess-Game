import { WebSocketServer } from "ws";
import { GameManager } from "./gameManager.js";
import userRouter from "./routes/user.routes.js";
import express from "express";
import dotenv from "dotenv";
import connectDB from "./db.js";
dotenv.config();

const app = express();

connectDB();
const PORT = process.env.PORT || 8000;

app.use(express.json());

//routes
app.use("/api/v1/user", userRouter);

app.listen(PORT, () => console.log("Express server started"));

const wss = new WebSocketServer({ port: 8080 });

const gameManager = new GameManager();

wss.on("connection", function connection(socket) {
  socket.on("error", function error(err) {
    console.log(err);
  });

  socket.on("message", function message(data) {
    const msg = JSON.parse(data.toString());

    switch (msg.type) {
      case "ADD_USER":
        gameManager.addUser(socket);
        break;
      case "INIT_GAME":
        console.log("INIT_GAME INITIATED");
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
      case "REMOVE_USER":
        gameManager.removeUser(socket);
        break;
      default:
        socket.send(
          JSON.stringify({
            type: "ERROR",
            message: "Unknown message type",
          }),
        );
        break;
    }
  });
});
