import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";

interface GamePayload {
  type: string;
  gameId: string;
  color: string;
}

interface WebSocketContextType {
  wsRef: React.RefObject<WebSocket | null>;
  handleGettingStarted: () => void;
  gamePayload: GamePayload | null;
}

interface WebSocketProviderProps {
  children: ReactNode;
}

const websocket = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider = ({ children }: WebSocketProviderProps) => {
  const [gamePayload, setGamePayload] = useState<GamePayload | null>(null);
  const navigate = useNavigate();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    wsRef.current = new WebSocket("ws://localhost:8080");

    //Connect to the backend websocket
    wsRef.current.onopen = () => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) return;
      wsRef.current.send(JSON.stringify({ type: "ADD_USER" }));
    };

    //Receives INIT_GAME message
    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data.toString());

      if (data.type === "GAME_START") {
        setGamePayload({
          type: data.type,
          gameId: data.gameId,
          color: data.color,
        });
        navigate("/game");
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
  }, [navigate]);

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
