/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: true,
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    // backend/ é um projeto NestJS à parte (Jest, não Vitest) — exclui
    // explicitamente para o watcher/runner do Vite não tentar transformar
    // decorators do Nest com o plugin do React.
    include: ["src/**/*.{test,spec}.{ts,tsx}", "scripts/**/*.spec.ts"],
    exclude: ["backend/**", "node_modules/**"],
  },
}));
