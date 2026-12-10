// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import sitemap from "@astrojs/sitemap";

// Pages kept out of search and the sitemap (BUILD-SPEC §5). Of the legal pages, only privacy and accessibility are indexed.
const NOINDEX = ["/book", "/start", "/members", "/404", "/terms", "/health-disclaimer"];

// https://astro.build/config
export default defineConfig({
  site: "https://lindsaybrier.com",
  trailingSlash: "never",
  // format "file" pairs with cleanUrls in vercel.json. The CSS (about 4 KB compressed) is inlined so the first paint
  // doesn't wait on a second round trip (T26); the CSP allows inline styles.
  build: { format: "file", inlineStylesheets: "always" },
  vite: {
    build: { assetsInlineLimit: 0 }, // keep processed scripts in files so the CSP needs no extra hashes
  },
  integrations: [sitemap({ filter: (url) => !NOINDEX.some((p) => new URL(url).pathname === p) })],
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Fraunces",
      cssVariable: "--font-display",
      weights: [400],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      fallbacks: ["Georgia", "serif"],
    },
    {
      provider: fontProviders.google(),
      name: "Kalam",
      cssVariable: "--font-letter",
      weights: [300, 400, 700],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["cursive"],
    },
    {
      provider: fontProviders.google(),
      name: "Chivo",
      cssVariable: "--font-text",
      weights: [400, 500, 600],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["system-ui", "sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "Caveat",
      cssVariable: "--font-hand",
      weights: [500, 600],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["cursive"],
    },
  ],
});
