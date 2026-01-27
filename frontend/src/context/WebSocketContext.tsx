import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import type {
  GamePayload,
  WebSocketContextType,
  WebSocketProviderProps,
  Turn,
} from "../pages/types";

const websocket = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider = ({ children }: WebSocketProviderProps) => {
  const [gamePayload, setGamePayload] = useState<GamePayload | null>(null);
  const navigate = useNavigate();
  const wsRef = useRef<WebSocket | null>(null);
  const [position, setPosition] = useState(
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR",
  );
  const [turn, setTurn] = useState<Turn>("white");

  useEffect(() => {
    if (wsRef.current) return;
    wsRef.current = new WebSocket("ws://localhost:8080");

    //Connect to the backend websocket
    wsRef.current.onopen = () => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) return;
      wsRef.current.send(JSON.stringify({ type: "ADD_USER" }));
    };

    //Receives INIT_GAME message
    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data.toString());
      console.log("WebSocket message received:", data);

      switch (data.type) {
        case "GAME_START":
          setPosition(data.fen);
          setGamePayload({
            type: data.type,
            gameId: data.gameId,
            color: data.color,
            fen: data.fen,
          });
          navigate("/game");
          break;

        case "INVALID_MOVE":
          console.log("Invalid Move");
          break;

        case "MOVE_MADE":
          const { fen, nextTurn } = data;
          console.log(
            "MOVE_MADE received! New FEN:",
            fen,
            "Next turn:",
            nextTurn,
          );
          setPosition(fen);
          setTurn(nextTurn);
          break;

        case "USER_ADDED":
          break;

        case "ERROR":
          break;
      }
    };

    wsRef.current.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
    return () => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
    };
  }, []);

  const handleGettingStarted = () => {
    if (!wsRef.current) return;

    if (wsRef.current.readyState !== WebSocket.OPEN) {
      console.log("WebSocket not ready yet");
      return;
    }
    wsRef.current.send(JSON.stringify({ type: "INIT_GAME" }));
  };

  const value: WebSocketContextType = {
    wsRef,
    handleGettingStarted,
    gamePayload,
    turn,
    position,
  };
  return <websocket.Provider value={value}>{children}</websocket.Provider>;
};

export const useWSContext = () => {
  const context = useContext(websocket);

  if (!context) {
    throw new Error("useWSContext must be used within WebSocketProvider");
  }
  return context;
};
