import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export const Home = () => {
  const navigate = useNavigate();
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    wsRef.current = new WebSocket("ws://localhost:8080");
    wsRef.current.onopen = () => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) return;
      wsRef.current.send(JSON.stringify({ type: "ADD_USER" }));
    };

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data.toString());

      if (data.type === "GAME_START") {
        navigate("/game");
      }
    };
  }, []);

  const handleGettingStarted = () => {
    if (!wsRef.current) return;

    if (wsRef.current.readyState !== WebSocket.OPEN) {
      console.log("WebSocket not ready yet");
      return;
    }
    wsRef.current.send(JSON.stringify({ type: "INIT_GAME" }));
  };

  return (
    <div className="h-screen bg-slate-900 flex justify-center items-center gap-12">
      <div>
        <img src="/chessboard.jpg" className="w-80 rounded-md h-auto" />
      </div>
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl text-white font-extrabold">
          Play Chess Online
        </h1>
        <button
          onClick={() => handleGettingStarted()}
          className="text-white bg-[#74ab49] rounded-sm py-2 px-6 text-xl font-semibold cursor-pointer transition-all duration-200 ease-out hover:bg-[#75ac4b] hover:scale-105 hover:shadow-lg active:scale-95"
        >
          Get Started
        </button>
      </div>
    </div>
  );
};
