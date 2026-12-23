import { slug as slugify } from "github-slugger";

/** A post or note is keyed by its frontmatter slug, or else its slugified title. */
export const entryId = (data: Record<string, unknown>) =>
  typeof data.slug === "string" ? data.slug : slugify(String(data.title));
