import rehypeStringify from "rehype-stringify";
import { unified } from "unified";
import { visit } from "unist-util-visit";

import type { Element, Root } from "hast";
import type { AstroFile } from "./types";

const stringifier = unified().use(rehypeStringify);

/**
 * Adds the table of contents, the article's h2s and h3s, to its frontmatter.
 * Astro collects headings as plain text; these keep their inline code. Runs
 * after `rehypeHeadingIds`, which gives each heading its id.
 */
export const rehypeToc = () => (tree: Root, file: AstroFile) => {
  const toc: { slug: string; depth: number; html: string }[] = [];
  visit(tree, "element", (node: Element) => {
    if (node.tagName !== "h2" && node.tagName !== "h3") return;
    toc.push({
      slug: String(node.properties.id),
      depth: Number(node.tagName[1]),
      html: stringifier.stringify({ type: "root", children: node.children }),
    });
  });
  ((file.data.astro ??= {}).frontmatter ??= {}).toc = toc;
};
