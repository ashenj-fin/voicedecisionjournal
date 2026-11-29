import { defineConfig } from "vite";
export default defineConfig({
  base: "/voicedecisionjournal/",
  server: {
    port: 5173,
    proxy: { "/voicedecisionjournal/api": "http://127.0.0.1:3000" },
  },
  preview: { port: 4173 },
});
