import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";

interface WebSocketContextType {
  wsRef: React.RefObject<WebSocket | null>;
  handleGettingStarted: () => void;
}

interface WebSocketProviderProps {
  children: ReactNode;
}

const websocket = createContext<WebSocketContextType | null>(null);

export const WebSocketProvider = ({ children }: WebSocketProviderProps) => {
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
        navigate("/");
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
