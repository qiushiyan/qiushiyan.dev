import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { h } from "hastscript";
import { SKIP, visit } from "unist-util-visit";

import { inlineMarkdownToHast } from "./inline";
import type { Element, Root } from "hast";
import type { VFile } from "vfile";

/*
  Fenced code blocks, prepared for Expressive Code, which renders them later
  in the pipeline:
    leading `#| filename:` → the frame title
    leading `#| caption:`  → a <figure> + <figcaption> around the block
    leading `#| file:`     → the block's code, read from that file beside the post
    <code-switcher> of several blocks → tabs, one per block, labelled by filename
  Code Hike's comment annotations inside the code (!mark, !collapse, !callout)
  are read by the Expressive Code plugin in code-annotations.ts.
*/

// Only these keys are read, so chunk options such as `#| echo: false` stay
// visible in the post about Quarto.
const META_LINE = /^#\|\s*(filename|caption|file):\s*(.*)$/;

const codeOf = (pre: Element) => {
  const [code] = pre.children;
  return pre.children.length === 1 && code.type === "element" && code.tagName === "code"
    ? code
    : undefined;
};

/** Reads the leading `#|` lines and removes them from the code, which `#| file:` replaces. */
const takeCodeMeta = (code: Element, post: VFile) => {
  const [text] = code.children;
  if (code.children.length !== 1 || text.type !== "text") return {};
  const lines = text.value.split("\n");
  const meta: { filename?: string; caption?: string; file?: string } = {};
  let start = 0;
  for (; start < lines.length; start++) {
    const match = lines[start].match(META_LINE);
    if (!match) break;
    meta[match[1] as "filename" | "caption" | "file"] = match[2].trim();
  }
  text.value = lines.slice(start).join("\n");
  if (meta.file) {
    const source = join(dirname(post.path), meta.file);
    if (text.value.trim())
      throw new Error(`A block with "#| file: ${meta.file}" has code of its own.`);
    if (!existsSync(source)) {
      throw new Error(`"#| file: ${meta.file}": no such file. "pnpm examples" records results.`);
    }
    text.value = readFileSync(source, "utf8").trimEnd();
  }
  return meta;
};

const langOf = (code: Element) =>
  String((code.properties.className as string[] | undefined)?.[0] ?? "").replace(/^language-/, "");

export const rehypeCodeMeta = () => (tree: Root, post: VFile) => {
  visit(tree, "element", (node, index, parent) => {
    if (node.tagName === "code-switcher") return SKIP;
    if (node.tagName !== "pre" || !parent || index === undefined) return;
    const code = codeOf(node);
    if (!code) return;
    const { filename, caption } = takeCodeMeta(code, post);
    if (filename) {
      code.data = {
        ...code.data,
        meta: `title="${filename.replace(/"/g, "&quot;")}"`,
      };
    }
    if (caption) {
      parent.children[index] = h("figure.code-figure", [
        node,
        h("figcaption", inlineMarkdownToHast(caption)),
      ]);
      return SKIP;
    }
  });
};

/**
 * `<code-switcher>` around several fenced blocks → the WAI-ARIA tabs markup.
 * The element's script (src/components/content-elements/code-switcher.astro)
 * makes the tabs switchable; without JavaScript the first tab shows.
 */
export const rehypeCodeSwitcher = () => (tree: Root, post: VFile) => {
  let count = 0;
  visit(tree, "element", (node) => {
    if (node.tagName !== "code-switcher") return;
    const blocks = node.children.flatMap((child) => {
      if (child.type !== "element" || child.tagName !== "pre") return [];
      const code = codeOf(child);
      if (!code) return [];
      const { filename } = takeCodeMeta(code, post);
      return [{ pre: child, label: filename ?? langOf(code) }];
    });
    const id = `code-switcher-${++count}`;
    node.properties = {};
    node.children = [
      h(
        "div.code-switcher-tabs",
        { role: "tablist", ariaLabel: "Files" },
        blocks.map(({ label }, i) =>
          h(
            "button",
            {
              type: "button",
              role: "tab",
              id: `${id}-tab-${i}`,
              ariaControls: `${id}-panel-${i}`,
              ariaSelected: i === 0 ? "true" : "false",
              tabIndex: i === 0 ? 0 : -1,
            },
            label,
          ),
        ),
      ),
      ...blocks.map(({ pre }, i) =>
        h(
          "div.code-switcher-panel",
          {
            role: "tabpanel",
            id: `${id}-panel-${i}`,
            ariaLabelledby: `${id}-tab-${i}`,
            hidden: i !== 0,
          },
          [pre],
        ),
      ),
    ];
    return SKIP;
  });
};
