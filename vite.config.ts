import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
// Removed: import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    // The conditional check for 'development' mode is still good practice
    // if you were to add other dev-only plugins later.
    // Removed: mode === 'development' && componentTagger(),
    // No direct replacement plugin needed here for basic component identification
    // as React DevTools browser extension typically handles this.
  ].filter(Boolean), // .filter(Boolean) helps remove `false` if the conditional is not met
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));