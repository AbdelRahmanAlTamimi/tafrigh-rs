import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// The design system is the single source of visual truth: tokens, fonts and component styles
// are imported from it rather than copied, so a regenerated design system needs no extra step.
const designSystem = new URL("../../design-system/project", import.meta.url).pathname;

export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    fs: { allow: [".", designSystem] },
  },
  resolve: { alias: { "@design-system": designSystem } },
  build: { target: "es2022", outDir: "dist" },
});
