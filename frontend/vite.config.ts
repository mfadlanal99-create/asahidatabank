import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: process.env.VITE_BASE_PATH || "/",
  plugins: [react()],
  server: {
    port: 5180,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/smts": {
        target: "http://127.0.0.1:5181",
        changeOrigin: true,
        ws: true,
      },
      "/tools": {
        target: "http://127.0.0.1:5191",
        changeOrigin: true,
        ws: true,
      },
      "/teka": {
        target: "http://127.0.0.1:5175",
        changeOrigin: true,
        ws: true,
      },
      "/rotex": {
        target: "http://127.0.0.1:5176",
        changeOrigin: true,
        ws: true,
      },
    },
  },
});
