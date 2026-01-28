import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router-dom";
import { WSProvider } from "./context/WebSocketContext.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <WSProvider>
        <App />
      </WSProvider>
    </BrowserRouter>
  </StrictMode>,
);
