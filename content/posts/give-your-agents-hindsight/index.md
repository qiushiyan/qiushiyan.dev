---
title: Give Your Agents Hindsight
slug: give-your-agents-hindsight
date: "2026-12-23"
description: |
  Looking back at old sessions helps your agents, and it helps you too.
tags:
  - LLM
headings:
- title: "Looking back"
  slug: looking-back
  depth: 2
- title: "What to ask"
  slug: what-to-ask
  depth: 2
- title: "Fix it in the right place"
  slug: fix-it-in-the-right-place
  depth: 2
- title: "Look again"
  slug: look-again
  depth: 2
- title: "Try it yourself"
  slug: try-it-yourself
  depth: 2
---

I have a CLI called [Envoy](https://github.com/qiushiyan/envoy) that lets one agent ask another for a code review. I had a feeling that agents were relearning it every time, so I asked one to go through two weeks of my sessions and check.

There wasn't a single usage error. But in 81 of 108 runs, the agent looked up the instructions before it started a review.

There was another problem I didn't know about. Envoy kept track of each review in a file with a random name. An agent would start the review in one shell command, and by the next command it no longer knew what the file was called.

Agents had come up with several ways to get it back. Some just took the newest file, which could have belonged to a different review.

The agent's first idea was to improve the instructions. I asked if we could delete the manual instead, because I only ever do two things with Envoy: ask one agent, or ask several.

So now there is one command to start a review, and the review skill shows it. The agent picks a name for the review, like `review-r1`, and uses the same name to get the result:

``` bash
envoy run review-r1 --with codex \
  --prompt-file brief.md
envoy collect review-r1
```

This is what worries me about agents working around problems. They're so good at it that you don't notice. The work gets done, just with more tokens and less attention left for the thing you asked for. And the next session starts from zero and does it all again.

## Looking back {#looking-back}

Most of us don't need to care about things like speculative decoding, and a language model can stay a black box. What we can work on is what goes in with it:

<figure class="image">
<svg viewBox="0 0 412 142" role="img" style="width:100%;max-width:32rem;height:auto" aria-label="Model plus context equals output. Context is circled, with a note that it is the part we control.">
<rect x="4" y="38" width="92" height="46" rx="8" style="fill:none;stroke:var(--color-border)"/>
<text x="50.0" y="67" style="font-size:17px;fill:var(--color-foreground);text-anchor:middle">model</text>
<text x="117" y="68" style="font-size:17px;fill:var(--color-foreground);text-anchor:middle">+</text>
<ellipse cx="204" cy="61" rx="68" ry="38" style="fill:color-mix(in srgb, var(--color-primary) 12%, transparent);stroke:var(--color-primary);stroke-width:2.5"/>
<text x="204" y="67" style="font-size:17px;fill:var(--color-foreground);text-anchor:middle;font-weight:600">context</text>
<text x="292" y="68" style="font-size:17px;fill:var(--color-foreground);text-anchor:middle">=</text>
<rect x="312" y="38" width="96" height="46" rx="8" style="fill:none;stroke:var(--color-border)"/>
<text x="360.0" y="67" style="font-size:17px;fill:var(--color-foreground);text-anchor:middle">output</text>
<text x="204" y="130" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:middle;fill:var(--color-foreground);font-weight:600">the part we control</text>
<path d="M204 116V103" style="stroke:var(--color-primary);stroke-width:2;fill:none"/>
</svg>
</figure>

Context can mean many things: the CLIs an agent runs, the skills and instructions it reads, what a tool prints when it fails, and the way you ask for help. That's what I mean by preparing agents for success.

The problem is that we write all of this by guessing what an agent will need, and then rarely check. Our past sessions have the commands that failed, the detours, and every time you had to repeat yourself.

So I've made a ritual of asking agents to read them. I have a skill for it called [improve-tool](https://github.com/qiushiyan/dotfiles/blob/main/claude/.claude/skills/improve-tool/SKILL.md), and I use it on my CLIs, my code review process, my notes, and the skill itself.

## What to ask {#what-to-ask}

These are the questions I come back to. The first one is the one I ask most.

| Question | What I found out |
| --- | --- |
| Is this worth keeping? | A check on my personal wiki complained in 32 of 51 sessions, mostly about things I didn't care about. I cut it from ten checks to three. |
| Where do agents get stuck? | They kept guessing field names in the tool I use to search old sessions. |
| What do I keep typing? | I was asking for this kind of analysis by hand, in almost the same words every time. That became improve-tool. |
| What do you want to teach me? | When I ask an agent to wait for more evidence, I should tell it what would be enough. |

The last one is about me. I had agents read my daily prompts and tell me about habits I hadn't noticed. I liked it enough to make it [a skill of its own](https://github.com/qiushiyan/dotfiles/blob/main/claude/.claude/skills/reflect/SKILL.md).

## Fix it in the right place {#fix-it-in-the-right-place}

Once you know what's wrong, it's tempting to add another line to the instructions. That line costs context in every session, and agents may not follow it anyway. I ask these questions first:

<my-steps>

#### Can we remove it?

One of my tools ended every session by suggesting what to work on next. For months it suggested the same task, which I never cared about.

An agent studied the sessions and designed a smarter way to pick. I asked, "What if it suggests nothing at all?" It agreed that was better.

#### Can code do it?

Another tool waits for tests and code review, then tells the agent what to fix. In one session a test failed while the review was still running. The tool said to wait, but the agent read the log and fixed the test anyway.

The agent was right, so I changed the tool. Now it passes on the first failure.

<figure class="image">
<svg viewBox="0 0 412 268" role="img" style="width:100%;max-width:32rem;height:auto" aria-label="A test fails while a code review is still running. The tool told the agent to wait until the review finished. The agent waited only until the test failed, then read the log and fixed the test. The tool now stops waiting at the first failure and passes on the log.">
<text x="0" y="17" style="font-size:12px;fill:var(--color-muted-foreground)">tests</text><rect x="56" y="0" width="104" height="26" rx="4" style="fill:none;stroke:var(--color-border)"/><text x="108.0" y="17" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:middle">running</text><path d="M166 9l8 8m0 -8l-8 8" style="stroke:var(--color-destructive);stroke-width:2;fill:none"/><text x="180" y="17" style="font-size:12px;fill:var(--color-muted-foreground)">one failed</text>
<text x="0" y="51" style="font-size:12px;fill:var(--color-muted-foreground)">review</text><rect x="56" y="34" width="300" height="26" rx="4" style="fill:none;stroke:var(--color-border)"/><text x="206.0" y="51" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:middle">running</text>
<path d="M170 24V268" style="stroke:var(--color-destructive);stroke-width:1;stroke-dasharray:2 4;fill:none"/>
<rect x="54" y="71" width="150" height="17" style="fill:var(--color-background)"/><text x="56" y="84" style="font-size:12px;fill:var(--color-foreground);font-weight:600">What my tool said</text><rect x="56" y="94" width="300" height="26" rx="4" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/><text x="206.0" y="111" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:middle">wait</text>
<rect x="54" y="133" width="150" height="17" style="fill:var(--color-background)"/><text x="56" y="146" style="font-size:12px;fill:var(--color-foreground);font-weight:600">What the agent did</text><rect x="56" y="156" width="112" height="26" rx="4" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/><text x="112.0" y="173" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:middle">wait</text><rect x="174" y="156" width="150" height="26" rx="4" style="fill:color-mix(in srgb, var(--color-primary) 18%, transparent);stroke:var(--color-border)"/><text x="249.0" y="173" style="font-size:12px;fill:var(--color-foreground);text-anchor:middle">read the log, fix the test</text>
<rect x="54" y="195" width="150" height="17" style="fill:var(--color-background)"/><text x="56" y="208" style="font-size:12px;fill:var(--color-foreground);font-weight:600">What my tool does now</text><rect x="56" y="218" width="112" height="26" rx="4" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/><text x="112.0" y="235" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:middle">wait</text><rect x="174" y="218" width="150" height="26" rx="4" style="fill:color-mix(in srgb, var(--color-primary) 18%, transparent);stroke:var(--color-border)"/><text x="249.0" y="235" style="font-size:12px;fill:var(--color-foreground);text-anchor:middle">pass on the failure</text>
</svg>
<figcaption>The dotted line marks when the test failed.</figcaption>
</figure>

#### Will the agent see it in time?

The right field names for my search tool were in a reference file, and agents rarely opened it. I moved them to the first page of the skill, and there were far fewer errors after that.

#### Is it clear?

Sometimes I just haven't explained what I want clearly enough. Anthropic's [prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) is a good place to start.

</my-steps>

## Look again {#look-again}

A fix is also a guess. An agent once studied four failures and wrote a rule to catch them. When a second agent tried the rule on the same four, it caught two.

So I go back after a change too. With Envoy, agents went from looking up the instructions in three out of four runs to fewer than one in five. But they still took about two minutes to get started, the same as before. That includes writing the request for the reviewer, so I don't know how much time the simpler command saved.

You can also test a change before you rely on it. If you have two versions of a skill, you can't tell which one works better by reading them. You need some kind of harness that gives both versions the same task, a few times each, in fresh sessions.

I built one for myself, and it has surprised me. improve-tool used to tell the agent to check its own writing before it finished. It almost never did, and a stronger sentence didn't help. Giving the check to a second agent did:

<figure class="image">
<svg viewBox="0 0 412 176" role="img" style="width:100%;max-width:30rem;height:auto" aria-label="Told to check its own writing, the agent did so in 1 of 13 runs. With a second agent doing the check, it happened in 33 of 33 runs.">
<text x="0" y="14" style="font-size:12px;fill:var(--color-foreground);font-weight:600">Check your own writing before you finish</text><text x="412" y="14" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:end">1 of 13 runs</text>
<rect x="0.0" y="26" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="20.6" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="41.2" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="61.8" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="82.4" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="103.0" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="123.6" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="144.2" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="164.8" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="185.4" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="206.0" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="226.6" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<rect x="247.2" y="26" width="17" height="17" rx="3" style="fill:none;stroke:var(--color-border)"/>
<text x="0" y="92" style="font-size:12px;fill:var(--color-foreground);font-weight:600">Give it to a second agent to check</text><text x="412" y="92" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:end">33 of 33 runs</text>
<rect x="0.0" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="20.6" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="41.2" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="61.8" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="82.4" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="103.0" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="123.6" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="144.2" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="164.8" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="185.4" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="206.0" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="226.6" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="247.2" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="267.8" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="288.4" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="309.0" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="329.6" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="350.2" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="370.8" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="391.4" y="104" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="0.0" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="20.6" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="41.2" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="61.8" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="82.4" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="103.0" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="123.6" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="144.2" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="164.8" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="185.4" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="206.0" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="226.6" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
<rect x="247.2" y="126" width="17" height="17" rx="3" style="fill:var(--color-primary);stroke:var(--color-primary)"/>
</svg>
<figcaption>Each square is one test run. A filled square means the check happened.</figcaption>
</figure>

Mine isn't public, but you can start small. Save a real task that went wrong. Write down what a good result looks like. Then run the old and the new version a few times each, and compare.

## Try it yourself {#try-it-yourself}

At the end of the day, session histories are plain text. Claude Code, Codex and Pi all store them as JSONL files on your machine, so any agent can read them.

They are noisy, though. In 60 of my sessions, only about 2% of the text was the conversation. The rest was tool output and metadata. If you do this often, you will want to give agents a better way to search. I use [Obelisk](https://github.com/tommy0103/obelisk), which puts all my sessions in a database.

You don't need it to begin. Pick one thing you've given your agents, and try this:

``` md
Look through my recent sessions in ~/.claude/projects that used <tool>. They are JSONL files and mostly tool output, so write a small script to pull out what you need.

Find where agents had to work around something, guess, or do a step twice, and where I had to correct them or ask again. Count how often each one happened and show me a short example.

Then tell me what you would change, starting with what we could remove. Try each fix on the examples you found. Which ones would it have helped, and what would it have made worse? Ask me before you build anything, because the logs don't show what I was fine with.
```

Claude Code deletes sessions after 30 days by default. If you want to look further back, raise `cleanupPeriodDays` in your settings.

Matt Pocock's [/retro](https://github.com/mattpocock/skills/blob/main/skills/engineering/retro/SKILL.md) is a good skill to read before you write your own. It looks at one session and suggests improvements to the agent's environment. Mine starts from a question and goes through many sessions. Yours should fit the projects you care about and the questions you keep asking.

It doesn't need a schedule. Sometimes I look back after three days, sometimes after a month. The smallest version is a question I ask at the end of a session that used something new:

> If there is one thing you could improve about the tool I asked you to use, what would help you the most?
