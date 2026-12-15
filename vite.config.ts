import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import path from "path";

export default defineConfig({
  plugins: [preact()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    target: "chrome68",
    cssTarget: "chrome68",
    minify: "esbuild",
    rollupOptions: {
      output: {
        // Keep optional modules in separate lazy chunks so uninstalled modules cost 0 KB
        manualChunks: undefined,
      },
    },
  },
});
