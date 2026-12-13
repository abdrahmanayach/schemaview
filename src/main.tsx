import { createRoot } from "react-dom/client";
import { App } from "./features/diagram/App";
import "@xyflow/react/style.css";
import "./style.css";
createRoot(document.getElementById("root")!).render(<App />);
