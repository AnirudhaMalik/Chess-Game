import { useWSContext } from "../context/WebSocketContext";

export const Home = () => {
  const { handleGettingStarted } = useWSContext();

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
