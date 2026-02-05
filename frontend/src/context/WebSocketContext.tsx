import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import type { Color, GamePayload, Values } from "../pages/types";

const wss = createContext<Values | null>(null);

export const WSProvider = ({ children }: { children: ReactNode }) => {
  const [gamePayload, setGamePayload] = useState<GamePayload | null>(null);
  const [isWaiting, setIsWaiting] = useState(false);
  const [invalidInput, setInvalidInput] = useState("");
  const [turn, setTurn] = useState<Color>("white");
  const [gameHistory, setGameHistory] = useState<string[]>([]);
  const [position, setPosition] = useState(
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR",
  );
  const [gameOver, setGameOver] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    console.log("Gamepayload:", gamePayload);
    if (gamePayload) {
      navigate("/game");
    }
  }, [gamePayload, navigate]);

  useEffect(() => {
    if (wsRef.current) return;
    wsRef.current = new WebSocket("ws://localhost:8080");

    wsRef.current.onopen = () => {
      wsRef.current?.send(JSON.stringify({ type: "ADD_USER" }));
    };

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case "GAME_START":
          setIsWaiting(false);
          setGamePayload({
            gameId: data.gameId,
            color: data.color,
            fen: data.fen,
            blackRemainingTime: data.blackRemainingTime,
            whiteRemainingTime: data.whiteRemainingTime,
            lastMoveTimestamp: data.lastMoveTimestamp,
            timeStarted: data.timeStarted,
            currentTurn: data.currentTurn,
          });
          setTurn("white");
          if (data.fen) {
            setPosition(data.fen);
          }
          break;
        case "WAITING":
          setIsWaiting(true);
          navigate("/game");
          break;
        case "INVALID_INPUT":
          setInvalidInput(data.message);
          break;
        case "MOVE_MADE":
          setGameHistory((prev) => [...prev, data.to]);
          setTurn(data.nextTurn);
          setPosition(data.fen);
          setGamePayload((prev) =>
            prev
              ? {
                  ...prev,
                  whiteRemainingTime: data.whiteRemainingTime,
                  blackRemainingTime: data.blackRemainingTime,
                  lastMoveTimestamp: data.lastMoveTimestamp,
                  currentTurn: data.nextTurn,
                }
              : null,
          );
          console.log(turn);
          console.log(position);
          break;
        case "GAME_OVER":
          setGameOver(true);
          break;
      }
    };
  }, [navigate]);

  const startGame = () => {
    if (!wsRef.current) return;
    wsRef.current.send(JSON.stringify({ type: "INIT_GAME" }));
  };

  const handleMove = (sourceSquare: string, targetSquare: string) => {
    if (!wsRef.current) return;
    wsRef.current.send(
      JSON.stringify({
        type: "MAKE_MOVE",
        from: sourceSquare,
        to: targetSquare,
      }),
    );
  };

  const value: Values = {
    startGame,
    isWaiting,
    position,
    turn,
    invalidInput,
    handleMove,
    gamePayload,
    gameHistory,
  };

  if (gameOver) {
    return (
      <div className="h-screen w-screen bg-slate-900 flex flex-col gap-2 items-center justify-center">
        <h1 className="text-white text-xl">Game Over</h1>
        <button
          onClick={() => {
            navigate("/");
            window.location.reload();
          }}
          className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all"
        >
          New Game
        </button>
      </div>
    );
  }

  return <wss.Provider value={value}>{children}</wss.Provider>;
};

export const useWSContext = () => {
  const context = useContext(wss);
  if (!context) {
    throw new Error("useWSContext must be used within WSProvider");
  }
  return context;
};
