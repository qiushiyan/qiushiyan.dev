import { h } from "hastscript";
import { SKIP, visit } from "unist-util-visit";

import { isInteractiveElement } from "./elements";
import { remoteImageSize } from "./remote-images";
import type { Element, Root } from "hast";
import type { AstroFile } from "./types";

/*
  Raw HTML elements in the content. Static ones become plain HTML here
  (styled in src/styles/content.css); interactive ones (elements.ts) stay as
  custom elements and are recorded in the entry's `elements` frontmatter, so
  the page loads their scripts.
*/

/** A Lucide icon, drawn inline. */
const icon = (className: string, shapes: Element[]) =>
  h(
    "svg",
    {
      ariaHidden: "true",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      className: [className],
    },
    shapes,
  );

const infoIcon = () =>
  icon("callout-icon", [
    h("circle", { cx: 12, cy: 12, r: 10 }),
    h("path", { d: "M12 16v-4" }),
    h("path", { d: "M12 8h.01" }),
  ]);

const botIcon = () =>
  icon("chat-icon", [
    h("path", { d: "M12 8V4H8" }),
    h("rect", { width: 16, height: 12, x: 4, y: 8, rx: 2 }),
    h("path", { d: "M2 14h2" }),
    h("path", { d: "M20 14h2" }),
    h("path", { d: "M15 13v2" }),
    h("path", { d: "M9 13v2" }),
  ]);

const personIcon = () =>
  icon("chat-icon", [
    h("circle", { cx: 12, cy: 8, r: 5 }),
    h("path", { d: "M20 21a8 8 0 0 0-16 0" }),
  ]);

/** One turn of a `<my-chat>`. The speaker's name is for screen readers; sighted readers get the icon. */
const chatMessage = (node: Element) => {
  const isAgent = node.properties.from === "agent";
  return h("div.chat-message", { className: [isAgent ? "chat-agent" : "chat-me"] }, [
    h("span.chat-avatar", [
      isAgent ? botIcon() : personIcon(),
      h("span.sr-only", isAgent ? "Agent:" : "Me:"),
    ]),
    h("div.chat-body", node.children),
  ]);
};

const staticElements: Record<string, (node: Element) => Element> = {
  /** `<my-callout title="…">`: an aside set off from the body text. */
  "my-callout": (node) =>
    h("aside.callout", [
      h("p.callout-title", [infoIcon(), String(node.properties.title ?? "Note")]),
      ...node.children,
    ]),
  /** `<my-chat title="…">`: a conversation, one `<my-message from="me | agent">` per turn. */
  "my-chat": (node) => {
    // Rewritten in place: the visitor goes on to walk these same nodes, and would warn about the tag.
    for (const child of node.children) {
      if (child.type === "element" && child.tagName === "my-message") {
        Object.assign(child, chatMessage(child));
      }
    }
    return h("figure.chat", [
      node.properties.title ? h("figcaption", String(node.properties.title)) : "",
      ...node.children,
    ]);
  },
  /** `<my-steps>`: each <h4> inside starts a numbered step. */
  "my-steps": (node) => h("div.steps", node.children),
  /** An embedded page, with a plain link out beneath it. */
  iframe: (node) => {
    const { src, title, caption, height } = node.properties;
    return h("figure.embed", [
      h("iframe", {
        src,
        title: String(title ?? caption ?? "Embedded page"),
        loading: "lazy",
        style: `height: ${height ?? "min(80dvh, 48rem)"}`,
      }),
      h("figcaption", [
        h("span", caption ? String(caption) : ""),
        src ? h("a", { href: src, target: "_blank", rel: "noreferrer" }, "Open in new tab") : "",
      ]),
    ]);
  },
  /** An image, captioned with its alt text. `.wider` images grow past the column on both sides. */
  img: (node) => {
    const alt = String(node.properties.alt ?? "");
    const wide = (node.properties.className as string[] | undefined)?.includes("wider");
    return h("figure.image", { className: wide ? ["wider"] : [] }, [
      h("zoom-image", [
        {
          ...node,
          properties: {
            ...remoteImageSize(String(node.properties.src ?? "")),
            ...node.properties,
            loading: node.properties.loading ?? "lazy",
            decoding: "async",
          },
        },
      ]),
      alt ? h("figcaption", alt) : "",
    ]);
  },
};

// Block-level output: Markdown wraps an element written on its own line in a
// <p>, and a block inside <p> is invalid HTML.
const isBlock = (name: string) => name in staticElements || isInteractiveElement(name);

export const rehypeCustomElements = () => (tree: Root, file: AstroFile) => {
  const used = new Set<string>();
  visit(tree, "element", (node, index, parent) => {
    if (!parent || index === undefined) return;
    if (node.tagName === "p") {
      const content = node.children.filter(
        (child) => !(child.type === "text" && child.value.trim() === ""),
      );
      const [only] = content;
      if (content.length === 1 && only.type === "element" && isBlock(only.tagName)) {
        parent.children[index] = only;
        return [SKIP, index];
      }
      return;
    }
    const transform = staticElements[node.tagName];
    if (transform) {
      parent.children[index] = transform(node);
      if (node.tagName === "img") used.add("zoom-image");
    } else if (isInteractiveElement(node.tagName)) {
      used.add(node.tagName);
    } else if (node.tagName.includes("-")) {
      console.warn(
        `[content] ${file.path}: <${node.tagName}> is not a known content element; it renders as an empty tag.`,
      );
    }
  });
  const frontmatter = ((file.data.astro ??= {}).frontmatter ??= {});
  frontmatter.elements = [...used];
};
