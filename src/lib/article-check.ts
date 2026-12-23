import { glob, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";

import { entryId } from "./content/entry-id";
import type { AstroIntegration } from "astro";

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;
const ARTICLE = /<article[^>]*>([\s\S]*)<\/article>/;

/**
 * Fails the build when a published post or note has no page, or a page with
 * nothing in it. Astro only logs an error thrown while rendering a `.md`
 * entry, and builds its page empty. The source files are read directly: an
 * entry missing from the collection would otherwise go unnoticed.
 */
export const articleCheck = (): AstroIntegration => ({
  name: "article-check",
  hooks: {
    "astro:build:done": async ({ dir, logger }) => {
      const problems: string[] = [];
      let count = 0;
      for await (const file of glob("content/{posts,notes}/*/index.{md,mdx}")) {
        const frontmatter = (await readFile(file, "utf8")).match(FRONTMATTER)?.[1];
        const data = parseYaml(frontmatter ?? "") as Record<string, unknown>;
        if (data.draft) continue;
        const page = `${file.split("/")[1]}/${entryId(data)}.html`;
        const html = await readFile(fileURLToPath(new URL(page, dir)), "utf8").catch(() => null);
        const body = html
          ?.match(ARTICLE)?.[1]
          .replace(/<[^>]*>/g, "")
          .trim();
        if (html === null) problems.push(`${file}: no page at /${page}`);
        else if (!body) problems.push(`${file}: /${page} has an empty article`);
        count++;
      }
      if (problems.length > 0) {
        throw new Error(
          `Articles missing from the build; look for the error above.\n${problems.join("\n")}`,
        );
      }
      logger.info(`${count} articles have content`);
    },
  },
});
