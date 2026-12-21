// @ts-check
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  site: "https://kanzo-tech.github.io",
  base: "/keasy.github.io",
  integrations: [mdx(), sitemap(), react()],
  output: "static",

  vite: {
    plugins: [tailwindcss()],
    // @kanzo-tech/mosaic starts DuckDB through a small worker wrapper that refuses a script from
    // another origin. Vite inlines assets under 4 kB as data: URLs, whose origin is not the page's,
    // so the wrapper would refuse to start: it has to be served as a file.
    build: {
      assetsInlineLimit: (file) => (file.endsWith(".worker.js") ? false : undefined),
    },
  },
});
