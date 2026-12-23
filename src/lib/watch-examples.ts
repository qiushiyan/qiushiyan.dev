import { dirname, join } from "node:path";
import type { AstroUserConfig } from "astro";

type Plugin = Extract<
  NonNullable<NonNullable<AstroUserConfig["vite"]>["plugins"]>[number],
  { name: string }
>;

/**
 * Makes `astro dev` render a post again when a file it shows through
 * `#| file:` changes. The Markdown pipeline reads those files itself, so Vite
 * doesn't know the post depends on them.
 */
export const watchExamples = (): Plugin => ({
  name: "watch-examples",
  enforce: "pre",
  transform(code, id) {
    const [path] = id.split("?");
    if (!path.endsWith(".mdx")) return;
    for (const [, file] of code.matchAll(/^#\|\s*file:\s*(\S+)/gm)) {
      this.addWatchFile(join(dirname(path), file));
    }
  },
});
