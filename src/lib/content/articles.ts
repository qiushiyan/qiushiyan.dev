import type { PipelineFrontmatter } from "@/lib/markdown/types";
import type { MarkdownHeading } from "astro";
import type { CollectionEntry } from "astro:content";

/** A post or a note: both render through src/layouts/article-layout.astro. */
export type Article = CollectionEntry<"posts"> | CollectionEntry<"notes">;

/** Drafts show in development and are left out of production builds. */
export const isPublished = (entry: { data: { draft: boolean } }) =>
  import.meta.env.DEV || !entry.data.draft;

export const byDateDesc = (a: { data: { date: Date } }, b: { data: { date: Date } }) =>
  b.data.date.valueOf() - a.data.date.valueOf();

/** The fields the Markdown pipeline adds (src/lib/markdown/types.ts), from `render(entry)`. */
export const pipelineFrontmatter = (frontmatter: Record<string, unknown>) =>
  frontmatter as unknown as PipelineFrontmatter;

/** The table of contents for an entry whose frontmatter has none: its h2s and h3s. */
export const tocHeadings = (headings: MarkdownHeading[]) =>
  headings
    .filter(({ depth }) => depth === 2 || depth === 3)
    .map(({ depth, slug, text }) => ({
      depth,
      slug,
      html: text.replace(/&/g, "&amp;").replace(/</g, "&lt;"),
    }));
