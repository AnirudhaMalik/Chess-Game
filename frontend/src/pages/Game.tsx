import { Chess, type Square } from "chess.js";
import { useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import type { onPieceDropProps } from "./types";

export const Game = () => {
  const [allowDragging, setAllowDragging] = useState(true);
  const [position, setPosition] = useState(
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR",
  );
  const chessRef = useRef(new Chess());

  const onPieceDrop = ({
    sourceSquare,
    targetSquare,
    piece,
  }: onPieceDropProps) => {
    if (!targetSquare || !piece) return false;

    const isTurn = chessRef.current.turn();
    console.log(isTurn);
    const pieceOnSquare = chessRef.current.get(sourceSquare as Square);
    if (!pieceOnSquare) return false;

    const color = pieceOnSquare.color;
    console.log(color);

    if (color !== isTurn) return false;

    const move = chessRef.current.move({
      from: sourceSquare,
      to: targetSquare,
    });
    if (move === null) {
      return false;
    } else {
      setPosition(chessRef.current.fen());
      return true;
    }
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
