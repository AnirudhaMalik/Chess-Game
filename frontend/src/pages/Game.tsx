import { useEffect, useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import type { onPieceDropProps } from "./types";
import { useWSContext } from "../context/WebSocketContext";

export const Game = () => {
  const [allowDragging, setAllowDragging] = useState(true);
  const [position, setPosition] = useState(
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR",
  );
  const { wsRef, gamePayload } = useWSContext();

  useEffect(() => {
    console.log(gamePayload);
  }, []);

  const onPieceDrop = ({
    sourceSquare,
    targetSquare,
    piece,
  }: onPieceDropProps) => {
    wsRef.current?.send(JSON.stringify({
      type:'MAKE_MOVE',
      
    }))


    
  };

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
