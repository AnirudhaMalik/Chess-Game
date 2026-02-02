import { useEffect, useState } from "react";
import { useWSContext } from "../context/WebSocketContext";
import type { TimerProps } from "../pages/types";

export const Timer = ({ color, activeTurn }: TimerProps) => {
  const { gamePayload, turn } = useWSContext();
  const [timer, setTimer] = useState<number | null>(null);

  useEffect(() => {
    if (!gamePayload) return;

    const initialTime =
      color === "white"
        ? gamePayload.whiteRemainingTime
        : gamePayload.blackRemainingTime;

    setTimer(initialTime);
  }, [gamePayload]);

  useEffect(() => {
    if (timer == null) return;
    if (color != activeTurn) return;

    const interval = setInterval(() => {
      setTimer((prev) => {
        if (!prev || prev <= 0) return 0;
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTurn, color,timer]);

  if (timer === null) return null;

  const minutes = Math.floor(timer / 60000);
  const seconds = Math.floor((timer % 60000) / 1000);

  return (
    <div className="text-white border-white border h-10 flex items-center justify-end py-4 ">
      <div className="border bg-gray-300 font-semibold text-lg text-gray-800 px-16 py-1 rounded-md">
        {minutes}:{seconds.toString().padStart(2, "0")}
      </div>
    </div>
  );
};
