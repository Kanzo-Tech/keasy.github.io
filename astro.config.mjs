// @ts-check
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
  // Served from the root of its own domain: GitHub Pages' custom domain, set in the repository's
  // Settings → Pages, with a CNAME `keasy` → `kanzo-tech.github.io` at kanzo.tech's DNS. Every
  // path goes through `url()` or BASE_URL, so a base would still work if the domain went.
  site: "https://keasy.kanzo.tech",
  integrations: [mdx(), sitemap(), react()],
  output: "static",
  // English keeps its URLs; Spanish is under /es/ (src/i18n/ui.ts says why).
  i18n: {
    locales: ["en", "es"],
    defaultLocale: "en",
    routing: { prefixDefaultLocale: false },
  },

  vite: {
    plugins: [tailwindcss()],
    // @kanzo-tech/mosaic starts DuckDB through a small worker wrapper that refuses a script from
    // another origin. Vite inlines assets under 4 kB as data: URLs, whose origin is not the page's,
    // so the wrapper would refuse to start: it has to be served as a file.
    build: {
      assetsInlineLimit: (file) => (file.endsWith(".worker.js") ? false : undefined),
    },
    // In development Vite pre-bundles dependencies into node_modules/.vite/deps, which moves
    // @kanzo-tech/mosaic away from the worker/ folder its `new URL("../worker/…", import.meta.url)`
    // names. Served from its own folder, the URL resolves as it does in the build.
    optimizeDeps: {
      exclude: ["@kanzo-tech/mosaic", "@duckdb/duckdb-wasm"],
    },
  },
});
