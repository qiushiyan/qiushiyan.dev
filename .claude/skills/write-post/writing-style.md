# Writing style

How a post should sound, for whoever drafts or edits one: like Qiushi explaining what they did to another programmer.

Take the voice from the pairs below. Each shows an agent's draft and what Qiushi made of it, with only their grammar corrected. Learn what each edit does, and find your own words for it: a phrase like "Think of it as" in every post becomes a habit of its own. The published posts are not a model: agents wrote most of the December 2026 ones, and Qiushi says the older ones, which are their own, could be better.

## What Qiushi changes

### Say the whole thing

Drafts compress. Name who did what, with which tool, and why, and join the steps with "so" and "because", even when the sentence gets long. Keep the paragraph short instead: one idea, usually two or three sentences.

> **Draft:** I had a feeling that agents were relearning it every time, so I asked one to go through two weeks of my sessions and check.

> **Qiushi:** I had a feeling that agents were relearning how to use Envoy every time, so I started a new Claude Code session, and asked it to go through two weeks of my session history and check how agents have been using the Envoy CLI.

"It", "one" and "check" became Envoy, a new session, and what was being checked. The added length is all facts. Commentary would make it longer and worse.

### Explain a thing before using it

Say what it does, what to think of it as, and a real use or two. The reader has never seen Qiushi's tools.

> **Draft:** I have a CLI called Envoy that lets one agent ask another for a code review.

> **Qiushi:** I have a CLI called Envoy that lets one agent talk to another model headlessly, in the same harness or across harnesses. Think of it as a basic implementation of an agent swarm. Example use cases include having Opus talk to Fable for system design advice before implementation, or having GPT 6.3 Astra review the work from Neon in Antigravity.

### Give the reason, then what follows from it

> **Draft:** To me a model is mostly a black box, and I don't care much about things like speculative decoding. I care about what I can do to make it work better for me.

> **Qiushi:** To most people a language model stays a black box, and we don't need to care about things like speculative decoding. However, given model + context = output, I care about what context I can maintain so the model works towards a better output.

The draft states a preference. The edit starts from the reader's position and gives the reason for it. The next one ends on what the reader should do:

> **Draft:** You don't need special tools to start. The files are plain text, but they're noisy.

> **Qiushi:** You don't need special tools to start. At the end of the day, the JSONL files are all plain text storage of the agent's work across all your tasks. You don't need a decoder, but they're noisy. […] So you will want to give agents a better tool for search and retrieval on your session history.

### Start from the question a reader already has

> **Draft:** Mostly I do this because I'm curious, and learning something new keeps me motivated in a way that asking an agent questions on demand doesn't.

> **Qiushi:** Some people might question why learn in the AI era anyway, since others are advocating that "sleep is all you need". Mostly I do this because I'm curious…

The draft answers a question nobody has asked yet. The edit asks it first, in the words people are using at the time, and links to where they say it.

### Cut what only decorates

Qiushi's edits get shorter when the words carry no facts. Link a person's name instead of introducing them, and list things instead of framing them.

> **Draft:** Hamel Husain, who teaches people how to test AI products, says to…

> **Qiushi:** [Hamel Husain](https://hamel.dev) says to…

> **Draft:** Lately I've been writing about AI agents: how to give them better tools, and how to learn from them. I also write about web development, data tooling and programming languages.

> **Qiushi:** I write about AI agents, web development, data tooling and programming languages.

### Pick an example the reader wouldn't expect

The hindsight post once opened on "in 81 of 108 runs, the agent looked up the instructions before it started a review". The number was right, and Qiushi still called it a bad example: "Of course they look at the instructions; it's a skill." It showed no hidden problem.

If a reader would say "of course", look for another case. Envoy's history held one: an agent asked for its review and was given one of different code, from nine days earlier.

## Building a post

- **Lead with the main point, then show an example.** This is the default for the post and for a section: what it says and why it matters, then the real case. Open on the case instead when it makes the reader want the answer.
- **Few examples, each told whole:** what they wondered, what they found, what they changed, whether it helped. Pick ones where something was at stake, show the wrong idea before the right one, and carry one example forward instead of starting another.
- **Be exact about a gap or a question too.** "I don't understand what a socket actually is" says more than "I had gaps in the fundamentals". Use code where it is clearer than a metaphor.
- **Say what the evidence doesn't show.** "I don't know how much time the simpler command saved" makes the rest believable.
- **A number only if it would change a reader's mind,** checked at its source and counted one way throughout.
- **Only what they said, did or felt.** Quotes are real, shortened and translated into English, and marked so. An invented exchange is fine when the post says it is one. Tools and people at work appear in general words, with no names or code.
- **Leave the reader with something** to try, to reconsider or still to wonder about. Don't stop suddenly, and don't repeat the post.

## What sounds machine-written

One of these is fine; a page of them is not.

- **Clipped sentences and fragments:** "They don't." "Then it stopped:" Join them to the sentence they belong to.
- **A lesson that would fit any post.** If the sentence would work in a post about learning piano, cut it.
- **A neat conclusion after every example.** Stop when the example has made the point.
- **Announcing what comes next:** "I have my own example." Start with the example.
- **Résumé lines:** "complicated projects", "complex cloud environments".
- **Answering objections nobody holds,** and disclaimers about claims the post doesn't make.
- **Headings and descriptions that sell the lesson.** Say what the section is about.

> **Avoid:** I don't expect to remember everything, so I try to make forgetting cheap.

> **Better:** If I come back in two years, I won't be asking what I studied on a particular date. I'll open a new session, say I ran into something, and ask how I learned it the first time.
