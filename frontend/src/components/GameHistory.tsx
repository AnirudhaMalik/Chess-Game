import { useWSContext } from "../context/WebSocketContext";

export const GameHistory = () => {
  const { gameHistory } = useWSContext();

  if (!gameHistory) return null;
  return (
    <div className="bg-gray-800 rounded-sm p-5 w-60 h-150 overflow-y-auto">
      <h2 className="text-white text-xl font-bold mb-4">Move History</h2>
      <div className="text-gray-300">
        {gameHistory.map((move, index) => {
          if (index % 2 === 0) {
            const moveNumber = Math.floor(index / 2) + 1;
            const whiteMove = gameHistory[index];
            const blackMove = gameHistory[index + 1] || "";

            return (
              <div key={index} className="flex gap-2">
                <span className="font-semibold">{moveNumber}.</span>
                <span className="w-12">{whiteMove}</span>
                <span>{blackMove}</span>
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
};
