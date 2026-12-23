import { h } from "hastscript";
import { visit } from "unist-util-visit";

import type { ElementContent, Root } from "hast";

type MdxElement = {
  type: "mdxJsxFlowElement" | "mdxJsxTextElement";
  name: string | null;
  attributes: { type: string; name?: string; value?: unknown }[];
  children: ElementContent[];
};

const isMdxElement = (node: unknown): node is MdxElement =>
  String((node as MdxElement).type).startsWith("mdxJsx");

/**
 * MDX parses the tags in a post as JSX. Lowercase ones (`<my-chat>`, `<sup>`)
 * become ordinary elements here, so the plugins after this one treat `.mdx`
 * and `.md` alike. Components such as `<TestWait />` are left for MDX.
 */
export const rehypeMdxElements = () => (tree: Root) => {
  visit(tree, (node) => {
    if (!isMdxElement(node) || !/^[a-z]/.test(node.name ?? "")) return;
    const { name, attributes, children } = node;
    const properties: Record<string, string | true> = {};
    for (const attribute of attributes) {
      if (!attribute.name || (attribute.value && typeof attribute.value !== "string")) {
        throw new Error(`<${name}> takes plain string attributes, not {…}.`);
      }
      properties[attribute.name] = (attribute.value as string | undefined) ?? true;
    }
    Object.assign(node, h(name!, properties, children));
  });
};
