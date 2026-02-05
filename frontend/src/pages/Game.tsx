import { Chessboard } from "react-chessboard";
import { useWSContext } from "../context/WebSocketContext";
import { Timer } from "../components/Timer";
import { useEffect, useState } from "react";
import type { Color, TimerArg } from "./types";
import { GameHistory } from "../components/GameHistory";

export const Game = () => {
  const { isWaiting, position, handleMove, gamePayload, turn } = useWSContext();
  const [timerArg, setTimerArg] = useState<TimerArg | null>(null);
  const boardOrientation: Color =
    gamePayload?.color === "black" ? "black" : "white";

  useEffect(() => {
    if (!gamePayload) return;
    const myColor = boardOrientation;

    setTimerArg({
      color: myColor,
      opponentColor: myColor === "white" ? "black" : "white",
    });
  }, [gamePayload, boardOrientation]);

  if (isWaiting) {
    return (
      <div className="h-screen w-screen bg-slate-900 flex items-center justify-center">
        <h1 className="text-xl text-white">Waiting for second player</h1>
      </div>
    );
  }

  const onPieceDrop = ({
    sourceSquare,
    targetSquare,
  }: {
    sourceSquare: string;
    targetSquare: string | null;
  }) => {
    if(!targetSquare) return false;
    console.log("Source:", sourceSquare, "Target:", targetSquare);
    handleMove(sourceSquare, targetSquare);
    return true;
  };

  // const isMyTurn = gamePayload?.color === turn;
  const chessboardInputs = {
    position,
    onPieceDrop,
    boardOrientation,
  };
  if (!timerArg) return null;
  return (
    <div className="h-screen bg-slate-900 flex  items-center  justify-center p-8 gap-4">
      <div className="w-full max-w-xl shrink-0">
        <Timer color={timerArg?.opponentColor} activeTurn={turn} />
        <div className="my-2">
          <Chessboard options={chessboardInputs} />
        </div>
        <Timer color={timerArg?.color} activeTurn={turn} />
      </div>
      <GameHistory />
    </div>
  );
};
