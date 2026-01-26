import { useRef, useState } from "react";
import { Chessboard } from "react-chessboard";
import { Chess, type Square } from "chess.js";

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
  }: {
    sourceSquare: string;
    targetSquare: string | null;
    piece: { pieceType: string };
  }) => {
    if (!targetSquare) return false;

    const turn = chessRef.current.turn();
    const pieceOnSquare = chessRef.current.get(sourceSquare as Square);
    if (!pieceOnSquare) return false;

    const color = pieceOnSquare.color;

    if (turn !== color) return false;

    const move = chessRef.current.move({
      from: sourceSquare,
      to: targetSquare,
      // promotion: piece,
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
