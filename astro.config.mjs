// @ts-check
import { defineConfig } from "astro/config";
import { config } from "./src/config.ts";

export default defineConfig({
  site: config.siteUrl,
  // Keeps the spaces between tags: "текст <a>посилання</a>" would otherwise lose its space.
  compressHTML: false,
  devToolbar: { enabled: false },
});
