# CLAUDE.md

This is a personal website built with Astro 7 with Tailwind v4, built to static files and served by Cloudflare Workers Static Assets; one small Worker in front of them counts post views in D1. Content contains post, notes and code recipes

There is no staging suite. A change is verified by `pnpm build` (it lists every page), `pnpm check`, `pnpm lint`, `pnpm examples` for posts with code examples, and `pnpm preview` for anything touching the Worker, headers or D1. `typescript` is a 7.1 nightly on purpose: `tsc` checks `.astro` files through `@astrojs/ts-content-mapper`, which needs 7.1, and `astro check` doesn't run on TypeScript 7.

`astro dev` detaches into the background when it detects a coding agent; `ASTRO_DEV_BACKGROUND=0` keeps it in the foreground, and `astro dev stop` ends a detached one.

Deploys run on Cloudflare Workers Builds, whose dashboard calls `pnpm cf:build`, `pnpm cf:deploy` (for `main`) and `pnpm cf:upload` (other branches), so `package.json` decides what each does. Builds need a full clone: `lastModified` comes from git.

## Rendering model

Every page is a static file. Astro builds with no adapter, so a route with `prerender = false` fails the build (`NoAdapterInstalled`): pages cannot read request data or D1. The only request-time code is `worker/index.ts`, and `wrangler.jsonc` routes to it with `run_worker_first: ["/api/*"]`; every other request is a static-asset hit that never runs the Worker, and an unknown path gets `dist/404.html`.

- **Per-visitor state lives in small client scripts:** the view count, the `/posts?tag=` filter, the theme and search.
- **URLs have no trailing slash:** `build.format: "file"` writes `dist/posts/<slug>.html`, which Workers Static Assets serves at `/posts/<slug>`. Public URLs are inbound links and feed GUIDs, so they don't change. A build's `Astro.url.pathname` keeps the file name (`/index.html`, `/posts.html`) where dev has `/` and `/posts`, so compare paths through `publicPath` (`src/lib/navigation.ts`).

**View counts:**

- `<view-count>` (`src/components/article/view-count.astro`) posts once per browser session to `/api/views/:slug`.
- The Worker accepts a slug only if `ASSETS` has a page at `/posts/<slug>` (drafts are never built), then checks same-origin and the `VIEWS_RATE_LIMITER` binding, and upserts D1 `post_views`.
- Schema changes are new SQL files in `migrations/`, applied with `wrangler d1 migrations`.

## Content pipeline

```
content/{posts,notes}/<dir>/index.md, or index.mdx + figures.tsx when it draws its own figures
content/  --collections (src/content.config.ts)-->  Markdown pipeline (src/lib/markdown/)  -->  HTML in Astro's content store
page  --render(entry)-->  <Content />
```

- **`index.md` or `index.mdx` is the source; edit it directly.** Write new ones as `.mdx`. A post's pictures are components in `figures.tsx` beside it, rendered to static HTML. Read `docs/figures.md` before drawing or changing one.
- **A post that shows what code prints takes both from files in `code/` beside it.** `pnpm examples <dir>` runs them again and fails if a recorded result differs; the site build never runs them. Read `docs/examples.md` before writing one.
- **`docs/showcase/` has working samples of what a post can use,** at `/showcase` in `astro dev` and in no build. Copy from it. A change that adds or alters syntax, a content element or an integration for posts updates its sample there.
- **The older `.md` files came out of Quarto, which is gone.** Results they show are a record of an old run. Four headings carry an explicit `{#id}` that differs from their text, because links point at it. Most don't parse as MDX, so leave them `.md`.
- **One line per paragraph,** so a sentence can be found by searching.
- **Read content through `src/lib/content/*`** (`getPosts`, `getNotes`, `getRecipes`, …): it hides drafts in production. Collections are `posts` and `notes` (Markdown) and `recipes` (`content/recipes/index.yaml` plus the source files).
- **The Markdown pipeline is remark/rehype under `unified()`** from `@astrojs/markdown-remark`; Astro 7's default processor (Sätteri) doesn't run remark or rehype plugins. The plugin order is in `src/lib/markdown/index.ts`, and `rehype-raw` runs first because custom elements in `.md` are raw HTML. `.mdx` goes through the same plugins, with its lowercase tags turned into ordinary elements first (`mdx-elements.ts`). It runs in Node during content sync and adds `readingTime`, `lastModified`, `toc` and `elements` to each entry's frontmatter (`src/lib/markdown/types.ts`).
- **Code blocks render with Expressive Code** (`src/lib/markdown/expressive-code.ts`), using the site's light and dark code themes. Authoring syntax:
  - Leading `#| filename:` / `#| caption:` lines become the frame title and a caption, and `#| file:` fills the block from a file beside the post. Other `#|` lines stay visible as code.
  - Code Hike's comment annotations `!mark(a:b)`, `!collapse(a:b)` (optionally `collapsed`) and `!callout[/regex/] text` (optionally `:right`). `src/lib/markdown/code-annotations.ts` translates them, using Expressive Code internals: after upgrading Expressive Code, check posts that use each annotation.
  - Highlighted inline code is written ``_py`code`_``; Shiki renders it (`src/lib/markdown/inline.ts`).
  - `<code-switcher>` around several fenced blocks becomes tabs.
- **Custom elements in content are static or interactive.**
  - Static ones (`<my-callout>`, `<my-chat>`, `<my-steps>`, `<iframe>`, images) become plain HTML at build (`src/lib/markdown/custom-elements.ts`).
  - Interactive ones are listed in `src/lib/markdown/elements.ts`. Each has a script component in `src/components/content-elements/`, and a page loads only the scripts its entry uses. A new one needs an entry in both. The build warns about an unknown hyphenated tag.
- **Images** in Markdown, including raw `<img>` tags, are resized and fingerprinted by `astro:assets` at build.
- **`lastModified` is the file's last git commit,** so any commit touching a post bumps its "Updated" date. Give a commit that rewrites files without changing what they say the trailer `Content-Migration: true`, and it is skipped.
- **After changing Expressive Code options or a Markdown plugin, delete `.astro/` and `node_modules/.astro/`.** Astro caches rendered `.md` by the post's text and doesn't notice the change; after an Expressive Code change, cached pages also keep linking an `ec.*.css` that dev answers with a 404.
- **An error while rendering a `.md` post is only logged, and its page ships empty.** `src/lib/article-check.ts` fails the build when a published post or note has no page or an empty article.

## Where things live

- **Layouts:**
  - `src/layouts/base-layout.astro`: the HTML shell, metadata and nav.
  - `page-layout.astro`: index pages.
  - `showcase.astro`: the dev-only `/showcase`, set like a post.
  - `article-layout.astro`: posts and notes. It renders the entry, its details and table of contents and the content-element scripts, and marks the body for search. The details and contents are one block, a line under the title that becomes the rail at 80rem, so `<view-count>` renders once.
- **Components by area:** `site/` (nav, theme, search, analytics), `article/`, `figures/` (the frame and the sketch pen for figures in posts), `lists/`, `post/`, `recipe/`, `content-elements/`.
- **Interactivity:**
  - Pages are static HTML with small inline scripts, usually a custom element.
  - The recipe editor (CodeMirror plus react-py, `client:only`) is the only React island. Figures in posts are React too, but render at build and ship no script.
  - Prefer a custom element for new interactive pieces.
- **Search:**
  - Pagefind indexes elements marked `data-pagefind-body` (the article bodies) at build.
  - The nav button imports Pagefind's UI on first use.
  - `astro dev` serves the last build's index.
- **OG cards:** `src/pages/og/[...card].png.ts` renders one PNG per page at build with satori and resvg; pages name theirs with `BaseLayout`'s `ogCard`.
- **Feed and sitemap:**
  - `/feed.xml` item GUIDs are the slashless post URLs. `@astrojs/rss` would add a trailing slash, which makes readers show every post as new, so `trailingSlash: false` stays.
  - `/sitemap.xml` is a small endpoint, so it can carry git dates.
- **Comments:** Giscus finds each post's discussion by `og:title`, so keep a post's `og:title` its bare title.
- **Theme:**
  - An inline pre-paint script (`src/components/site/theme-script.astro`) sets the `.dark` class on `<html>` from `localStorage.theme`.
  - It dispatches `themechange` for widgets that follow the theme (Giscus, the recipe editor).
- **Shared values:** site identity in `src/lib/site.ts`, routes in `src/lib/navigation.ts`. Dates go through `formatDate` (`src/lib/format.ts`), in UTC so builds don't depend on the machine's time zone.

## Styling

- **`src/styles/globals.css` holds the whole Tailwind v4 config:** CSS-first design tokens for light and `.dark`. Dark mode is the `.dark` class (`@custom-variant dark`), not the OS media query.
- **Typography-plugin overrides stay in `src/styles/typography.config.mjs` through `@config`.** Moving them to CSS reorders `.prose` against spacing utilities; the file header explains why.
- **One text column:** the nav and index pages sit in `max-w-column`, and `--measure` in `article.css` is the same 36rem of text, so every left edge matches. Only the recipe workspace spans the page (`wideNav`).
- **Reading type and layout are plain CSS in `src/styles/article.css`:** body size, the rhythm in units of `--line`, code's breakout past the column, margin notes and the rail. `src/styles/content.css` styles the HTML the Markdown pipeline produces and the site's look for Expressive Code blocks.
- **Code colours** are the light and dark themes in `src/lib/markdown/code-themes.ts`, built from the palette in `tailwind-code-theme.ts`. Keep every token at 4.5:1 contrast or better in both themes.
- **Design direction:**
  - Quiet chrome and text-first lists.
  - One accent hue in both themes.
  - Motion only in response to input, never on content entrance. Page-to-page title morphs are native cross-document view transitions (`@view-transition` in `globals.css`), with no client router.

## Conventions

Commit on main without prs directly unless asked otherwise, push is left with the user.

Named exports, lowercase-dash file names, `.astro` components by default, and comments only where they explain why.
