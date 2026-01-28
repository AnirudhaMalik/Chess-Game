import { Chessboard } from "react-chessboard";
import { useWSContext } from "../context/WebSocketContext";

export const Game = () => {
  const { isWaiting, position, handleMove, gamePayload, turn } = useWSContext();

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
    targetSquare: string;
  }) => {
    console.log("Source:", sourceSquare, "Target:", targetSquare);
    handleMove(sourceSquare, targetSquare);
    return true;
  };

  const boardOrientation = gamePayload?.color === "black" ? "black" : "white";
  const isMyTurn = gamePayload?.color === turn;
  const chessboardInputs = {
    position,
    onPieceDrop,
    boardOrientation,
  };
  return (
    <div className="h-screen bg-slate-900 flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <Chessboard options={chessboardInputs} />
      </div>
    </div>
  );
};
