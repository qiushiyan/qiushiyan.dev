import { unified } from "@astrojs/markdown-remark";
import rehypeRaw from "rehype-raw";
import remarkHeadingAttrs from "remark-heading-attrs";
import remarkUnwrapImages from "remark-unwrap-images";

import { rehypeCodeMeta, rehypeCodeSwitcher } from "./code-blocks";
import { rehypeCustomElements } from "./custom-elements";
import { rehypeInlineCode } from "./inline";
import { rehypeMdxElements } from "./mdx-elements";
import { remarkArticleMetadata } from "./metadata";
import { remarkCloseCustomElements, remarkRawImages } from "./raw-html";
import type { Root } from "hast";
import type { VFile } from "vfile";

export { expressiveCodeOptions } from "./expressive-code";

/*
  The Markdown pipeline for everything in content/: Quarto's GFM output, and
  the .mdx posts that draw their own figures.
  Astro runs these plugins during content sync, in Node; Expressive Code's
  rehype plugin is appended after them by its integration.

    remark: {#id} headings → raw HTML fixes → image unwrapping → metadata
    rehype: parse raw HTML (or MDX tags) → code switchers → code meta → custom elements → inline code
*/
/** MDX has parsed its tags already, and rehype-raw throws on the nodes it makes. */
const rehypeRawHtml = () => {
  const parseRawHtml = rehypeRaw();
  return (tree: Root, file: VFile) =>
    file.path.endsWith(".mdx") ? undefined : parseRawHtml(tree, file);
};

export const markdownProcessor = unified({
  // Quarto already writes typographic quotes and dashes.
  smartypants: false,
  remarkPlugins: [
    remarkHeadingAttrs,
    remarkCloseCustomElements,
    remarkRawImages,
    remarkUnwrapImages,
    remarkArticleMetadata,
  ],
  // Astro parses raw HTML only after these run; the custom elements need it first.
  rehypePlugins: [
    rehypeRawHtml,
    rehypeMdxElements,
    rehypeCodeSwitcher,
    rehypeCodeMeta,
    rehypeCustomElements,
    rehypeInlineCode,
  ],
});
