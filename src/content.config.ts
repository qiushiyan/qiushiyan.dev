import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { parse as parseYaml } from "yaml";

import { entryId } from "@/lib/content/entry-id";
import { htmlToPlainText, renderInlineMarkdown } from "@/lib/markdown/inline";

/*
  The site's content model. Posts and notes are Markdown, or .mdx when
  they use components; recipes are source files listed in content/recipes/index.yaml.
  Read entries through src/lib/content/*, which hides drafts in production.
*/

/** Fields posts and notes share. */
const article = {
  title: z.string(),
  date: z.coerce.date(),
  /** The public URL, so it stays when the title changes. */
  slug: z.string(),
  /** Drafts show in development only. */
  draft: z.boolean().default(false),
};

const generateId = ({ data }: { data: Record<string, unknown> }) => entryId(data);

const posts = defineCollection({
  loader: glob({ pattern: "*/index.{md,mdx}", base: "./content/posts", generateId }),
  schema: z
    .object({
      ...article,
      tags: z.array(z.string()).default(["other"]),
      /** One line of Markdown, rendered to `descriptionHtml`. */
      description: z.string(),
    })
    .transform(async (data) => {
      const descriptionHtml = await renderInlineMarkdown(data.description);
      return {
        ...data,
        descriptionHtml,
        descriptionText: htmlToPlainText(descriptionHtml),
      };
    }),
});

const notes = defineCollection({
  loader: glob({ pattern: "*/index.{md,mdx}", base: "./content/notes", generateId }),
  schema: z.object({
    ...article,
    category: z.string().default("Other"),
    /** Plain text, for meta tags. */
    description: z.string(),
  }),
});

/**
 * One entry per recipe, keyed `<group>/<slug>` (e.g. `python/polymorphism-over-if-else`),
 * with the source of each listed file.
 */
const recipes = defineCollection({
  loader: file("./content/recipes/index.yaml", {
    parser: (text) => {
      const groups = parseYaml(text) as Record<
        string,
        { title: string; slug: string; files: string[] }[]
      >;
      return Object.entries(groups).flatMap(([group, list]) =>
        list.map((recipe) => ({
          id: `${group}/${recipe.slug}`,
          group,
          ...recipe,
        })),
      );
    },
  }),
  schema: z
    .object({
      group: z.string(),
      title: z.string(),
      slug: z.string(),
      files: z.array(z.string()).min(1),
    })
    .transform(async (data) => ({
      ...data,
      files: await Promise.all(
        data.files.map(async (path) => ({
          name: path.split("/").pop()!,
          source: await readFile(join(process.cwd(), "content/recipes", path), "utf8"),
        })),
      ),
    })),
});

export const collections = { posts, notes, recipes };
