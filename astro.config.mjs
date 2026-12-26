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
    //
    // Mosaic's own packages are left out with it. Pre-bundled for the charts but served raw to
    // @kanzo-tech/mosaic, @uwdata/mosaic-sql would load twice, and a query built by one copy is a
    // node the other does not know: the timeline's query threw "Node is null or undefined" and the
    // band stayed empty in `astro dev`. The build bundles one copy, so it never showed there.
    optimizeDeps: {
      exclude: [
        "@kanzo-tech/mosaic",
        "@duckdb/duckdb-wasm",
        "@uwdata/mosaic-core",
        "@uwdata/mosaic-sql",
      ],
    },
  },
});
