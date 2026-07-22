import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/ibd-toolkit/",
  plugins: [
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "icons/icon.svg"],
      manifest: {
        name: "IBD Toolkit",
        short_name: "IBD Toolkit",
        description:
          "A free, offline toolkit for Crohn's disease and inflammatory bowel disease: insurance rights, restroom access law, a validated symptom index, and medication taper scheduling.",
        theme_color: "#0f6e5e",
        background_color: "#f7f9f8",
        display: "standalone",
        start_url: "/ibd-toolkit/",
        scope: "/ibd-toolkit/",
        icons: [
          {
            src: "icons/icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
          {
            src: "icons/icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,json}"],
      },
    }),
  ],
});
