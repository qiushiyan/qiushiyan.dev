import type { AstroIntegration } from "astro";

/**
 * Serves docs/showcase/index.mdx, samples of what a post can use, at
 * /showcase in `astro dev`. Builds don't get the route.
 */
export const showcase = (): AstroIntegration => ({
  name: "showcase",
  hooks: {
    "astro:config:setup": ({ command, injectRoute }) => {
      if (command !== "dev") return;
      injectRoute({
        pattern: "/showcase",
        entrypoint: new URL("../layouts/showcase.astro", import.meta.url),
      });
    },
  },
});
