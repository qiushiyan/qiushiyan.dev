import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import expressiveCode from "astro-expressive-code";
import pagefind from "astro-pagefind";
import { defineConfig, fontProviders } from "astro/config";

import { articleCheck } from "./src/lib/article-check";
import { expressiveCodeOptions, markdownProcessor } from "./src/lib/markdown";
import { showcase } from "./src/lib/showcase";
import { watchExamples } from "./src/lib/watch-examples";

/*
  A fully static site: `astro build` writes every page to dist/. Nothing in
  src/ runs per request; the only request-time code is the view-count Worker
  in worker/ (see wrangler.jsonc).
*/
export default defineConfig({
  site: "https://qiushiyan.dev",
  // URLs have no trailing slash: /posts/<slug> is served from dist/posts/<slug>.html.
  trailingSlash: "never",
  build: { format: "file" },
  devToolbar: { enabled: false },
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  integrations: [
    // The recipe editor is the only React island; figures in posts render to static HTML.
    react(),
    expressiveCode(expressiveCodeOptions),
    // Posts with figure components. It uses `markdown.processor` below, and follows Expressive Code.
    mdx(),
    // Indexes the built pages for site search (src/components/site/site-search.astro).
    pagefind(),
    articleCheck(),
    showcase(),
  ],
  markdown: { syntaxHighlight: false, processor: markdownProcessor },
  fonts: [
    {
      // Text and titles. Cut down by scripts/cut-newsreader.sh.
      provider: fontProviders.local(),
      name: "Newsreader",
      cssVariable: "--font-newsreader",
      fallbacks: ["Georgia", "serif"],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/newsreader-roman.woff2"],
            weight: "400 600",
            style: "normal",
          },
          {
            src: ["./src/assets/fonts/newsreader-italic.woff2"],
            weight: "400 600",
            style: "italic",
          },
        ],
      },
    },
    {
      provider: fontProviders.google(),
      name: "Geist",
      cssVariable: "--font-geist-sans",
      weights: ["400 700"],
      fallbacks: ["ui-sans-serif", "system-ui", "sans-serif"],
    },
    {
      provider: fontProviders.google(),
      name: "JetBrains Mono",
      cssVariable: "--font-jetbrains-mono",
      weights: ["400 700"],
      fallbacks: ["ui-monospace", "monospace"],
    },
  ],
  vite: {
    plugins: [tailwindcss(), watchExamples()],
    // The recipe editor island (CodeMirror + react-py) is ~520 KB and loads on recipe pages only.
    build: { chunkSizeWarningLimit: 600 },
  },
});
