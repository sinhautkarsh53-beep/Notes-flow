import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/notes": {
        target: "http://127.0.0.1:3000",
        changeOrigin: true,
      },
      "/drawings": {
        target: "http://127.0.0.1:3000",
        changeOrigin: true,
      },
      "/auth":{
        target:"http://127.0.0.1:3000",
        changeOrigin:true,
      }
    },
  },
  preview: {
    port: 4173,
    proxy: {
      "/notes": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
      "/drawings": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
