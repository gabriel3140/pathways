import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 3001,
    host: 'localhost',
    hmr: {
      port: 3001,
      host: 'localhost'
    },
    watch: {
      usePolling: true // This can help with file watching issues
    }
  },
  preview: {
    port: 3001,
    host: true
  }
});
