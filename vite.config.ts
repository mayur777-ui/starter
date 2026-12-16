import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";

export default defineConfig({
  root: "frontend",
  plugins: [tailwind()],
  server: {
    host: "127.0.0.1",
    strictPort: true,
    proxy: { "/api": "http://127.0.0.1:8000" },
  },
});
