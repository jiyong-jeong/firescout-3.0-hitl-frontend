/// <reference types="vitest/config" />
import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    css: false,
  },
  resolve: {
    alias: [
      { find: "@", replacement: path.resolve(__dirname, "src") },
      { find: "@components", replacement: path.resolve(__dirname, "src/components") },
      { find: "@common", replacement: path.resolve(__dirname, "src/common") },
      { find: "@pages", replacement: path.resolve(__dirname, "src/pages") },
      { find: "@api", replacement: path.resolve(__dirname, "src/api") },
      { find: "@store", replacement: path.resolve(__dirname, "src/store") },
      { find: "@types", replacement: path.resolve(__dirname, "src/types") },
      { find: "@styles", replacement: path.resolve(__dirname, "src/styles") },
      { find: "@form", replacement: path.resolve(__dirname, "src/components/form") },
      { find: "@Icons", replacement: path.resolve(__dirname, "src/common/Icons") },
    ],
    dedupe: ["react", "react-dom"]
  },
});
