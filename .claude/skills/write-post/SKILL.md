---
name: write-post
description: Brainstorm, draft, revise and publish a post on this site. Use when the user wants to write a blog post or note, or to improve one that exists.
---

# Write a post

Help Qiushi turn something they did or think into a post that a stranger finishes and takes something from. They bring the ideas and the final word; you find the evidence, sharpen the point, write, and get it read. You are done when it is published, or when the draft is committed and waiting for them.

Their messages are often dictated, so an odd word may be a misheard name ("Astro" for Astra, "capsule" for CAP).

## 1. Find the point

Discuss before you draft.

1. **Read the real material first:** their past sessions on the subject (the `obelisk` skill), the project or notes it came from, and what others have written about it.
2. **Interview them.** Say what you found, including anything that contradicts their notes, and argue where you disagree. Then ask numbered questions, each with the answer you would pick. The first is always what one point the post makes.
3. **Propose the shape:** the point, a title or two, the sections, and which real story carries it. Wait for a yes.

**A change to a published post** is smaller: agree on the point of the change, then edit. It has no draft flag to hold it back, so make it in a worktree (`gwt create -n <branch>`), give the URL from a dev server there, and merge it on their word.

## 2. Draft it on the page

Write `content/posts/<dir>/index.mdx` with `draft: true`, and give them the URL in `pnpm dev`, since they judge the page and not the Markdown. Aim for 1,400 to 2,000 words. The repository is public, history included, so private details stay out from the first commit.

Pictures, conversations and code that runs are part of the first draft: copy from `docs/showcase/`, and read `docs/figures.md` or `docs/examples.md` before making one.

Read `content/posts/give-your-agents-hindsight/index.mdx` for the voice. The posts from before December 2026 are not a model.

- **A person sharing what they did,** for readers with some experience. It doesn't tell anyone how they should work or learn.
- **Say the point plainly, once and early, with why it matters.** Then show it. After an example, stop: a last line that explains the lesson is the habit that most makes a draft sound machine-written.
- **One idea to a paragraph,** two or three sentences, in the words they would say aloud.
- **Few examples, each told whole:** what they wondered, what they found, what they changed, whether it helped. Pick ones where something was at stake. Show the wrong idea before the right one.
- **A number only if it would change a reader's mind,** checked at its source and counted one way throughout.
- **Real quotes, shortened and translated into English,** and marked as such. An invented exchange is fine when the post says it is one.
- **Nothing they didn't say, do or feel.** Where you had to assume, ask in your report: "is it true that you didn't know about this?"
- **Tools and people at work** are described in general words, with no names or code.
- **An ending that looks back,** without repeating the post.

## 3. Have it read

Finish the review before you ask for their edits, so that nobody changes text under them. When a full draft is ready, open one reviewer with `start-session`: Codex at medium effort, in a background tab. Using this skill is their approval for you to lead that conversation, and later rounds go to the same tab. Tell it what Qiushi wants from the post, in their words, and to:

- read the rendered page first, on a desktop and a phone, and write down where it was bored or lost before opening the source;
- then check claims against the sessions and files behind them;
- name the one point it took away, what to cut first, sentences that sound machine-written with plainer ones, and where a picture would beat prose;
- change nothing, start no other agents, and leave work names out of its answer.

Argue with what it says. Lines that are Qiushi's own words or requests stay, though it may suggest better wording. Report what changed because of the review, and what you turned down and why.

## 4. Learn from their edits

They like to edit a few passages by hand, as a pattern for the rest. Commit the draft first so that their edits are a clean diff, and leave the file alone until they say they are done. Notes to you are in `[brackets]`.

Commit their version as it is. Then answer each note, say what pattern you see and how you would apply it, and wait for a yes before rewriting the whole post with it. When a pattern would hold for every post, propose it as a change to this skill.

## 5. Publish

On their word, and only then: for a new post, set `date` to today and remove `draft`. Run the checks in `CLAUDE.md`, commit and push `main`. Before pushing, list any other unpushed commits that would go live with it.
