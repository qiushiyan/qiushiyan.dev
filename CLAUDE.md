# CLAUDE.md

This file provides guidance to coding agents when working with code in this repository.

Qiushi's personal site and blog: posts, notes and code recipes. Agents do most of the writing and the code; Qiushi directs and edits. Astro builds every page to a static file, served by Cloudflare. The only code that runs per request is `worker/`, which counts post views.

## Working here

- **Writing or improving a post:** use the `write-post` skill.
- **Commit straight to `main`,** without a PR unless asked. An edit to a published post waits on a branch until Qiushi approves it. **Pushing `main` publishes the site,** so push only when told to.
- **Show how something looks instead of describing it.** Build it, look at it in a browser in light, dark and phone width, and give Qiushi the URL. When the direction is open, build a few versions to choose from.
- **Check with** `pnpm build`, `pnpm check` and `pnpm lint`; there are no tests. Add `pnpm examples` when a post's code changed, and `pnpm preview` for the Worker, headers or D1.
- **`astro dev` puts itself in the background when an agent starts it.** `astro dev stop` ends it, and `ASTRO_DEV_BACKGROUND=0` keeps it in the foreground.

## Content

- **`content/{posts,notes}/<dir>/index.mdx` is the source.** Older ones are `.md`, and most of those don't parse as MDX, so leave them. Results they show are a record of an old run.
- **One line per paragraph,** so a sentence can be found by searching.
- **`docs/showcase/` holds a working sample of the syntax posts can use,** at `/showcase` in `pnpm dev` and in no build. Copy from it, and update it in any change that adds or alters what a post can use.
- **Pictures** are components beside the post: `docs/figures.md`. **Code shown with its result** is a file beside the post: `docs/examples.md`. Read the guide before making one.
- **A post's "Updated" date is the last commit to its `index` file.** Give a commit that rewrites files without changing what they say the trailer `Content-Migration: true`, and it is skipped.

## What breaks quietly

- **A published `slug`, title and explicit `{#id}` stay as they are,** typos included. Links, feed readers and view counts hold the slug, and comments are found by title.
- **URLs have no trailing slash.** Compare paths through `publicPath`, since a build sees `/posts.html` where dev sees `/posts`.
- **After changing a Markdown plugin or Expressive Code's options, delete `.astro/` and `node_modules/.astro/`.** Astro keeps serving the old rendering otherwise. Give a zero length in those options its unit (`0px`): a bare `0` drops the rule that uses it. After upgrading Expressive Code, look at `/showcase`, since the annotations use its internals.
- **The build's CSS is not dev's.** Its minifier merges declarations, and has turned a working scroll animation into one browsers drop. Look at new CSS in `dist/`, or in `pnpm preview`.
- **Cloudflare's dashboard calls the `cf:*` scripts by name.**

## Design

- Quiet chrome, text-first lists, one accent colour in both themes.
- Newsreader is for reading: text, titles and lists. Geist is for labels: the nav, dates, figures and tables. `scripts/cut-newsreader.sh` remakes the font files, which hold Latin letters at weights 400–600 only.
- Every page shares the text's left edge, and from 80rem the nav's place in the left margin. The recipe editor is the exception.
- Nothing in a post is wider than its text unless the post asks for it (`wider`). Code scrolls instead.
- Motion answers input. Content never animates in.
- Pages ship little JavaScript: a new interactive piece is a custom element. React is for figures, which render at build, and the recipe editor.
