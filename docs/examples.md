# Code examples in posts

How a post shows code together with what it prints, for the agent writing one. The
code is a real file beside the post, and a command records its output. A reader can
then trust that the result came from the code above it, and so can the next edit.

See it working at `/posts/example-patterns` in `pnpm dev`. It is a draft post, so it
never ships; copy from `content/posts/example-patterns/`.

## Decide whether it needs to run

- **The post shows a result:** make it an example, as below. Never type a result in.
- **A fragment, a config file, a command to copy:** type it into the post as an
  ordinary code block. `pnpm examples` lists these as not run, so check that none of
  them shows a result.
- **A number from private data, such as session logs:** keep the query and its output
  private, publish only totals the owner has approved, and say in the post how they
  were counted. Read the number from one place when the prose, a chart and its `alt`
  all use it.

## Write one

```
content/posts/<dir>/
  index.mdx
  code/lru.ts           a helper, imported by the others
  code/two-slots.ts     prints the result
  code/two-slots.out    what it printed, recorded
  code/by-size.json     the same, for a result the post imports
```

````mdx
import bySize from "./code/by-size.json";

```ts
#| filename: two-slots.ts
#| file: code/two-slots.ts
```

```txt
#| file: code/two-slots.out
```

Going from one slot to two saves {bySize[1] - bySize[2]} reads.

<MissChart misses={bySize} reads={6} />
````

1. Write the code, and the blocks that show it.
2. `pnpm examples <dir> --write` runs each example and records what it prints.
3. Read the results. Do they say what the prose says?
4. `pnpm examples <dir>` runs them again and fails if anything differs. Do this before
   every commit that touches the post, and commit the results with it.

- **Print the same thing every time.** Fix the seed, sort the rows, leave out times and
  paths. Save the response of a live API as a file, and say when it was fetched.
- **Pick an example that a plausible mistake would get wrong.** Code can run and still
  not show what the post claims. The gallery's cache is right at every size but two
  when it has the obvious bug, so two is the size it shows.
- **Print JSON when a chart or a sentence needs the numbers,** so nothing is copied.
- **Another language** is one line in `commands` in `scripts/examples.mjs`.

## What gets caught

| Mistake                                      | Caught by                                        |
| -------------------------------------------- | ------------------------------------------------ |
| the code changed and its result didn't       | `pnpm examples`                                  |
| a result edited or invented in a `.out` file | `pnpm examples`                                  |
| a type error                                 | `pnpm check`                                     |
| a block naming a file that isn't there       | the build, once the post is published            |
| a result typed into the post                 | nobody: `pnpm examples` lists the block, so look |
| code that runs but doesn't prove the point   | nobody: that is what reading the results is for  |

The site build shows the recorded results and never runs an example. An unrelated edit
can't change an old post or be blocked by one, and a published result is a record of
the day it was run.

## What was chosen, and what would change it

**Code in files, for now.** The other choice is just as valid: keep the code in the
post, in blocks marked to run, with a command that writes each result underneath. Both
were built for the same post (four TypeScript examples, a helper and a chart), and both
caught a broken helper and an edited result.

|                       | Code in files (chosen)                                                         | Code in the post                                                                     |
| --------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| Reading and searching | the post only names the code, so an edit moves between files (11 in the trial) | code, result and prose in one place (2 files)                                        |
| Tools                 | run, type-check, lint and format with what the repo has                        | only what the command provides; a wrong argument type went unnoticed                 |
| What we maintain      | a short script, and a few lines in the renderer                                | twice the script: it finds blocks, joins them to the shared setup and edits the post |
| On the page           | every example shows its `import`                                               | one-line examples stay one line                                                      |

Move to code in the post when posts are mostly short snippets that build on each other,
such as a run of queries against one table, or when agents keep leaving the prose and
the files out of step. If you do, teach the command to type-check, record results as
fenced blocks (MDX rejects HTML comments), and move the existing examples over so
there is one way to do it.

**Quarto was the way before, and was removed in December 2026.** Each older post
existed twice, and neither this machine nor the hosting build could run it. For a long
statistical post with many plots, it may still be the right tool, in a project of its
own that hands this site finished Markdown.
