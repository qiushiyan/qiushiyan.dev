---
name: write-post
description: Brainstorm, draft, revise and publish a post on this site. Use when the user wants to write a blog post or note, or to improve one that exists.
---

# Write a post

Help Qiushi turn something they did or think into a post that a stranger finishes and takes something from. They bring the ideas and the final word; you find the evidence, sharpen the point and write. You are done when it is published, or when the draft is committed and waiting for them.

Their messages are often dictated, so an odd word may be a misheard name ("Astro" for Astra, "capsule" for CAP).

**A change to a published post** is smaller: agree on its point, edit in the style below, and skip the rest. It has no draft flag to hold it back, so make it in a worktree (`gwt create -n <branch>`), give the URL from a dev server there, and merge it on their word.

## 1. Find the point

Read the real material first: their past sessions on the subject (the `obelisk` skill), the project or notes it came from, and what others have written about it.

Then tell them what you found, argue against the idea once where you disagree, and interview them with the `grilling` skill. The first question is what one point the post makes. Ask one from the other side too, such as what would make a reader close the page.

You have an outline when they agree on the point, a title or two, and the sections.

## 2. Plan each section

Bring them a plan before any draft, and discuss it until they say yes. Think about the words and the pictures together. Cover every section that carries the point, the opening included:

<example>
**Where the fix goes**
- **Conveys:** adding a line to the instructions is the last thing to try, since every session pays for it.
- **Opens with:** "Once you know what's wrong, it's tempting to add another line to the instructions."
- **Shows:** the tool that said "wait" while a test had already failed.
- **Picture:** three rows on one time axis: what the tool said, what the agent did, what the tool does now. The reader sees the wasted wait. In words alone it takes a paragraph.
</example>

Write the opening as the real sentence. A picture can be a sketch, a chart, a conversation or a figure the reader can try, and `docs/figures.md` says which suits what. Many sections need none: say so. Say too when a section has no real case behind it yet, and ask for one or offer to cut it.

## 3. Draft it on the page

Write `content/posts/<dir>/index.mdx` with `draft: true`, pictures included. Copy syntax from `docs/showcase/`, and read `docs/figures.md` or `docs/examples.md` before making either. The December 2026 posts run 1,400 to 1,900 words; write less when the material is thinner. The repository is public, history included, so private details stay out from the first commit.

Go through the draft line by line against the writing style, and look at the page on a desktop and a phone. Then give them the URL in `pnpm dev`, since they judge the page and not the Markdown, with anything only they can confirm: "is it true that you didn't know about this?" Include every reason or opinion you supplied in their name.

In the same message, offer a second pair of eyes: another model that reads the post in the browser as a visitor would. If they want it, finish that before they read or edit, so nobody changes text under them.

## 4. A second pair of eyes, when they say yes

Open one reviewer with `start-session`: Codex at medium effort, in a background tab. Their yes covers leading that conversation, and later rounds go to the same tab. Tell it what Qiushi wants from the post, in their words, and to:

- read the rendered page first, and write down where it was bored or lost before opening the source;
- then check claims against the sessions and files behind them;
- name the one point it took away, what to cut first, which sentences sound machine-written, and where a picture would beat prose;
- change nothing, start no other agents, and leave work names out of its answer.

Argue with what it says. Qiushi's own words and requests stay, though it may suggest better wording. Report what changed because of it, and what you turned down and why.

## 5. Learn from their edits

They like to edit a few passages by hand, as a pattern for the rest. Commit the draft first so that their edits are a clean diff, and leave the file alone until they say they are done. Notes to you are in `[brackets]`.

Commit their version as it is. Then answer each note, say what pattern you see, and wait for a yes before rewriting the whole post with it.

## 6. Publish

On their word, and only then: for a new post, set `date` to today and remove `draft`. Run the checks in `CLAUDE.md`, commit and push `main`. Before pushing, list any other unpushed commits that would go live with it.

Then propose the one or two lines of this skill that their edits and complaints on this post would change, or say that none would.

## Writing style

It should sound like a person who did the work telling another programmer about it. Read `content/posts/give-your-agents-hindsight/index.mdx` for the voice, though it opens on its story and the default is the point first. Posts from before December 2026 are not a model.

- **Lead with the main point, then show an example.** This is the default for the post and for a section: what it says and why it matters, then the real case.
- **Short paragraphs, short sentences.** One idea to a paragraph, two or three sentences, in words they would say aloud.
- **Few examples, each told whole:** what they wondered, what they found, what they changed, whether it helped. Pick ones where something was at stake, show the wrong idea before the right one, and carry one example forward instead of starting another.
- **Be exact.** Name the thing, the question or the gap: "I don't understand what a socket actually is" says more than "I had gaps in the fundamentals". Use code where it is clearer than a metaphor.
- **A number only if it would change a reader's mind,** checked at its source and counted one way throughout.
- **Only what they said, did or felt.** Quotes are real, shortened and translated into English, and marked so. An invented exchange is fine when the post says it is one. Tools and people at work appear in general words, with no names or code.
- **End by looking back,** without repeating the post.

These habits make a draft sound machine-written. One is fine; a page of them is not.

- **A lesson that would fit any post.** If the sentence would work in a post about learning piano, cut it.
- **A neat conclusion after every example.** Stop when the example has made the point.
- **Announcing what comes next:** "I have my own example." Start with the example.
- **Résumé lines:** "complicated projects", "complex cloud environments".
- **Answering objections nobody raised,** and disclaimers about claims the post doesn't make.
- **Fragments for effect:** "They don't." "Then it stopped:"
- **Headings and descriptions that sell the lesson.** Say what the section is about.

<example type="avoid">
I don't expect to remember everything, so I try to make forgetting cheap.
</example>

<example>
If I come back in two years, I won't be asking what I studied on a particular date. I'll open a new session, say I ran into something, and ask how I learned it the first time.
</example>
