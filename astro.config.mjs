import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import node from "@astrojs/node";
import vercel from "@astrojs/vercel";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

const isDevServer = process.argv.includes("dev");

export default defineConfig({
  site: "https://nora.elonehoo.me",
  output: "server",
  devToolbar: {
    enabled: false
  },
  server: {
    host: true
  },
  integrations: [sitemap(), react()],

  vite: {
    define: {
      "import.meta.env.PUBLIC_VERCEL_UPLOADS": JSON.stringify(Boolean(process.env.VERCEL))
    },
    ...(isDevServer ? { optimizeDeps: { force: true } } : {}),
    plugins: [tailwindcss()],
    build: {
      cssCodeSplit: false,
      assetsInlineLimit: 2048
    }
  },

  // On Vercel, images go through Vercel's own optimizer: Astro's /_image
  // function answers 500 there. Its sizes must list every width a page asks
  // for, or the width is dropped from the srcset.
  adapter: process.env.VERCEL
    ? vercel({
        imageService: true,
        imagesConfig: {
          sizes: [640, 720, 750, 828, 1080, 1200, 1800, 1920, 2048, 2880, 3840],
          formats: ["image/avif", "image/webp"]
        }
      })
    : node({ mode: "standalone" })
});
