import { createRoot } from "react-dom/client";
import App from "./App.tsx";

// ✅ Import global Tailwind styles
import "./index.css";

// ✅ Create root and render the app
const root = document.getElementById("root");

if (root) {
  createRoot(root).render(<App />);
} else {
  console.error("❌ Root element not found.");
}
