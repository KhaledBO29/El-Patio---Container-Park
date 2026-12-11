import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  server: { proxy: { "/api": "http://127.0.0.1:4174" } },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "images/*.jpg"],
      workbox: {
        globPatterns: [
          "**/*.{js,css,html,ico,png,svg,txt,woff,woff2,jpg,jpeg,webp}",
        ],
      },
      manifest: {
        name: "El Patio — Container Park",
        short_name: "El Patio",
        description: "Gastronomía y experiencias en Pasto",
        theme_color: "#0b0c0e",
        background_color: "#0b0c0e",
        display: "standalone",
        icons: [
          {
            src: "/favicon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable",
          },
        ],
      },
    }),
  ],
});
