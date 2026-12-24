# Figures in posts

How a post gets its pictures, for the agent drawing one. Every figure is written
as code beside its post and becomes static HTML at build. Treat the patterns here
as a start: when a post needs something else, make it, as long as it passes
[the checks](#before-you-finish).

See them working at `/showcase` in `pnpm dev`; the source is
`docs/showcase/figures.tsx`.

## Decide what the reader should see

Start from the sentence the figure has to prove, and leave out what doesn't serve
it. If the prose already makes the point, skip the figure.

| The point is                                 | Use                                            | Working example                               |
| -------------------------------------------- | ---------------------------------------------- | --------------------------------------------- |
| an idea or how parts relate                  | a sketch                                       | the equation (hindsight), the loop (showcase) |
| something sent that never arrives            | a sketch with a lost arrow                     | the lost reply (showcase)                     |
| words someone said, and where they came from | HTML, words kept exact, a line from the source | the recalled notes (teaching)                 |
| what happened when                           | HTML rows on a shared axis                     | the failed test (hindsight)                   |
| how many out of how many                     | HTML, one mark for each                        | the test runs (hindsight)                     |
| what sits in which slot                      | an HTML grid                                   | the page table (teaching)                     |
| what changes if you change one thing         | radio buttons, no script                       | the retry (showcase)                          |
| a question worth guessing at                 | a disclosure, no script                        | the prediction (showcase)                     |
| what one change sets off                     | checkboxes and CSS transitions, no script      | the page table (teaching)                     |
| who asks whom, and what comes back           | a custom element that sends dots along arrows  | the shared count (Durable Objects intro)      |

"Showcase" is the page above; "hindsight" is `give-your-agents-hindsight` and
"teaching" is `teaching-an-agent-to-teach-me`, each with its own `figures.tsx`.

A sketch is for a model, with a few short labels. Anything read word for word, or
scanned closely, stays in the site's own type. A post can use both.

## Write one

The post is `content/posts/<dir>/index.mdx`, with its figures in `figures.tsx`
beside it:

```mdx
import { ToolLoop } from "./figures";

I run the same loop every week:

<ToolLoop />
```

```tsx
import { Figure } from "@/components/figures/figure";
import { sketch } from "@/components/figures/sketch";

export const ToolLoop = () => (
  <Figure caption="Optional, for what the picture can't say.">
    {sketch({ alt: "Change the tool, then replay a real task.", height: 60 }, ({ box, arrow }) => {
      box("change", 3, 3, 110, 50, "Change");
      box("replay", 231, 3, 110, 50, "Replay", { fill: true });
      arrow("change", "replay", "then");
    })}
  </Figure>
);
```

HTML figures use Tailwind classes and the theme's colours (`border`, `bg-muted`,
`text-primary`), so both themes work without a second version.

- **Name a value the figure depends on.** In the failed-test figure, one constant says
  when the test failed, and every bar and the red line follow it. That makes the
  second edit cheap.
- **Keep a helper in its post** until a second post needs it. Only the frame and
  the sketch pen are shared.
- **One accent.** Fill or colour the part the sentence is about, and nothing else.
- **`alt` replaces what is inside** for a screen reader. Give it to a picture. Leave
  it off when the words inside should be read, and never put controls under it.
- **Interaction has to teach something** the still figure can't. It works without
  JavaScript, and what shows first makes sense alone.
- **Motion shows cause and effect,** and only after the reader does something. Start each
  part as the one before it ends, keep a chain under a second, and undo it faster.
  Put transitions under `prefers-reduced-motion: no-preference`, so without them the
  figure goes straight to its end state.
- **A figure that needs a script,** or one in a `.md` post, is a custom element in
  `src/components/content-elements/`. It can still draw with `sketch`: the shared count
  lays a second SVG over the still drawing for the parts that change.

In `.mdx`, `{` and `<` in prose are code: put them in backticks or write `&lt;`.

## What the build catches

A sketch stops the build when text is cut off, too wide for its box or crossed by
a line, when boxes overlap, and when an arrow runs through a box or names one that
isn't there. The message says which. A page with an empty article stops it too.

Nothing checks an HTML figure's layout, and nothing can tell that a figure is
misleading or dull. That is what looking is for.

## Before you finish

Look at the figure in its post, in a browser:

- light and dark
- a desktop, a 390px phone and a 320px one; inside `<my-steps>` the column is
  about 40px narrower
- no text under 12px, and no line through a word
- the point survives without colour
- the words match the prose, and any number matches its source

## What was chosen, and what would change it

- **MDX, not a fence in Markdown.** Astro caches rendered Markdown by the post's
  text, so a changed renderer keeps serving the old figure, and an error in one is
  only logged. MDX is built with the page: it follows its imports and fails loudly.
- **Rough.js, not the Excalidraw or tldraw SDK.** They give a similar look but need
  a browser to export, and leave a generated file to keep in step. Rough.js is
  quiet upstream; it is pinned, runs only at build, and `sketch.tsx` is the only
  file that knows about it. If an upgrade breaks it, replace the few shapes used
  there.
- **No layout engine.** You place every box. When a graph branches and joins again,
  or you catch yourself adding routing to `sketch.tsx`, give that graph to a real
  layout tool and compare on that figure. Beautiful Mermaid lays such graphs out
  well, with labels too small for a phone; its styles also leak into other figures
  unless scoped.
- **No chart library.** The first post with real data should try Observable Plot,
  rendered at build. A chart of what an example printed reads its recorded JSON:
  see [examples.md](examples.md).

After changing Rough.js, its dependencies or the font, look at every sketch again:
the lockfile is what keeps them drawn the same.
