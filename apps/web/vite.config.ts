import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: "./",
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    cors: false,
    proxy: {
      "/sim/": { target: "http://127.0.0.1:47831", changeOrigin: true },
    },
  },
  build: { outDir: "dist", emptyOutDir: true },
});
