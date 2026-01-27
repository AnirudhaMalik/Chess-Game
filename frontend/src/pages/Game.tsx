import { useEffect, useState } from "react";
import { Chessboard } from "react-chessboard";
import type { onPieceDropProps } from "./types";
import { useWSContext } from "../context/WebSocketContext";

export const Game = () => {
  const [allowDragging, setAllowDragging] = useState(true);
  const { wsRef, position, turn, gamePayload } = useWSContext();

  const onPieceDrop = ({
    sourceSquare,
    targetSquare,
    // piece,
  }: onPieceDropProps) => {
    wsRef.current?.send(
      JSON.stringify({
        type: "MAKE_MOVE",
        from: sourceSquare,
        to: targetSquare,
      }),
    );
    console.log("Current position:", position);
    return true;
  };

  useEffect(() => {
    if (!gamePayload) {
      setAllowDragging(false);
      return;
    }

    const isMyTurn =
      (turn === "white" && gamePayload.color === "white") ||
      (turn === "black" && gamePayload.color === "black");

    setAllowDragging(isMyTurn);
  }, [turn, gamePayload]);

  const chessboardOptions = {
    allowDragging,
    position,
    onPieceDrop,
  };
  return (
    <div className="h-screen bg-slate-900 flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <Chessboard options={chessboardOptions} />
      </div>
    </div>
  );
};
