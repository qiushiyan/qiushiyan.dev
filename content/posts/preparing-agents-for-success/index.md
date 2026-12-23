---
title: Preparing Agents for Success
slug: preparing-agents-for-success
date: "2026-12-23"
description: |
  Agents work around bad tools without telling you. I look for it in my old sessions.
tags:
  - LLM
draft: true
headings:
- title: "What I can change"
  slug: what-i-can-change
  depth: 2
- title: "What I ask"
  slug: what-i-ask
  depth: 2
- title: "Where the fix goes"
  slug: where-the-fix-goes
  depth: 2
- title: "Checking the fix"
  slug: checking-the-fix
  depth: 2
- title: "What the logs don't show"
  slug: what-the-logs-dont-show
  depth: 2
- title: "Trying it"
  slug: trying-it
  depth: 2
---

While an agent was helping me with [my last post](/posts/teaching-an-agent-to-teach-me), it needed a screenshot of the page. Its first try failed:

``` bash
AB="agent-browser --session v2"
$AB open http://localhost:4321
# command not found: agent-browser --session v2
```

My shell is zsh, which treats that whole string as the name of one program. bash would have split it into words. The agent worked this out, wrote a small function instead, and got its screenshot:

``` bash
ab() { agent-browser --session v2 "$@"; }
ab open http://localhost:4321
```

It didn't mention any of this. I found out later, when I had other agents look through my old sessions for problems with that tool. Two more sessions had made the same mistake this month, four times between them, and only one of the four was even recorded as an error.

Agents are so good at getting past things like this that I rarely hear about them. They find another way, spend some tokens and context on it, and go back to what I asked for. Then the next session starts from zero and does it again.

## What I can change {#what-i-can-change}

To me a model is mostly a black box, and I don't care much about things like speculative decoding. I care about what I can do to make it work better for me. That means the CLIs it runs, the skills and instructions it reads, what a tool prints when it fails, and the way I ask for things. I call this preparing agents for success. If I run the same kind of task next month, I don't want to type the same prompt again or watch an agent fall into the same trap.

Claude Code saves each session as a file on my machine, including the commands that failed and the times I had to repeat myself. So I keep asking agents to go back, read those files and tell me what I should change. I do it for my CLIs, my code review process, my notes, and the skill I use to do it, which is called [improve-tool](https://github.com/qiushiyan/dotfiles/blob/main/claude/.claude/skills/improve-tool/SKILL.md).

## What I ask {#what-i-ask}

| What I want to know | Something we found |
| --- | --- |
| Where do agents get stuck? | Four broken browser commands. Only one was recorded as an error. |
| Is this still worth keeping? | A check on my personal wiki complained in 32 of 51 sessions, mostly about things I didn't care about. It went from ten checks to three. |
| Did my last change work? | Agents made far fewer mistakes with my session search tool. Another change to the same tool did nothing. |
| What do I keep typing? | I kept asking for this kind of analysis by hand, in almost the same words. That became improve-tool. |
| What do you want to teach me? | To give "exit criteria". When I ask an agent to wait for more evidence, I should say what would be enough. |

Only five of my last 30 questions were about fixing something that annoyed me. The most common one, with nine, was whether something was working or worth keeping.

The last one is more open. Last week I had agents read through my daily prompts, find patterns I didn't know I had, and tell me what they wanted to teach me. I liked that enough to have it turned into a [skill of its own](https://github.com/qiushiyan/dotfiles/blob/main/claude/.claude/skills/reflect/SKILL.md).

## Where the fix goes {#where-the-fix-goes}

When an agent trips over something, the easy fix is to add a line to its instructions. I try to ask these questions first, in order:

<my-steps>

#### Can we remove it?

One of my tools used to end every session by suggesting what to work on next. For months it suggested the same task, which I never cared about. An agent studied the sessions and designed a better way to pick suggestions. I asked, "What if it suggests nothing at all?" It agreed that was better than its own design.

#### Can code do it?

I have a tool that waits for tests and code review on a change, then tells the agent what to fix. In one session a test failed while the review was still running. My tool said to wait. The agent fetched the log on its own and fixed the test. I could have written "always wait for the review" in bigger letters, but the agent was right, so I changed the tool.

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

Agents using my session search tool kept guessing the names of its fields, like `tool_name` when it's just `name`. The right names were in a reference file that they rarely opened. I put them on the first page of the skill.

#### Is it clear?

Only then do I work on the wording. Anthropic's [prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) is a good place to start, especially "Prefer general instructions over prescriptive steps."

</my-steps>

## Checking the fix {#checking-the-fix}

In one case, an agent studied four failures and proposed a rule to catch them. I had asked a second agent the same question, and it tried the rule on those four failures. It would have caught two.

So the first check is cheap: try the fix on the examples it came from.

That doesn't tell me how agents will behave with it, though. If I have two versions of a skill, I can't tell which one works better by reading them. For that I need a harness, something that gives both versions the same task in fresh sessions, several times, and checks what the agents did.

I used mine to test a change to improve-tool itself. After it rewrites something, I want the new text checked once more. The skill told the agent to do that itself before finishing, and it almost never did. Making the sentence sharper didn't help. What worked was having a second agent do the check:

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

The second agent isn't free. In one of the tests it made the run take about twice as long.

My harness isn't public, but the idea is small. Save a real task where something went wrong, write down what a good result looks like before you change anything, and run the old and the new version a few times each. Keep the answer out of reach. One of my test agents found the real fix in my git history.

Sometimes the harness tells me I wasted my time. This week I had improve-tool rewritten to be shorter and clearer, and spent about $90 worth of tokens comparing it with the old version. The log says: "This is a tie, not an improvement."

## What the logs don't show {#what-the-logs-dont-show}

They show what happened, but not what I thought about it. An agent once counted 85 commands that it assumed I had to approve by hand, and it redesigned a skill to avoid them. The new way took two steps where the old one took one. A couple of weeks later I read its reasoning:

<my-chat title="August 24, translated and shortened">

<my-message from="me">

I don't care about permissions here at all. I run Claude Code with permission checks turned off, and I want my skills to be able to run any command. You don't need to put this much effort into it.

</my-message>

</my-chat>

I had never approved a single one of them. If something in the logs could be a problem or could just be how I like to work, I want the agent to ask me.

## Trying it {#trying-it}

You don't need special tools to start. The files are plain text, but they're noisy. In 60 of my sessions, only about 2% of the text was the conversation, and the rest was tool output and metadata.

I use [Obelisk](https://github.com/tommy0103/obelisk), which puts my sessions into a database that agents can search. I tested it against the raw files with two questions. Counting how often a tool failed took about a minute and a half either way. Finding two old conversations took under a minute with Obelisk and almost five minutes or more without it, partly because one of the files was gone and only Obelisk had a copy. Both ways found the same problems.

Claude Code deletes sessions after 30 days by default. If you want to look back further, raise `cleanupPeriodDays` in your settings, and remember that those files can contain private things.

Then pick one thing you've given your agents, and try something like this:

``` md
Look through my recent sessions in ~/.claude/projects that used <tool>. They are JSONL files and mostly tool output, so write a small script to pull out what you need.

Find where agents had to work around something, guess, or do a step twice, and where I had to correct them or ask again. Count how often each one happened and show me a short example.

Then tell me what you would change, starting with what we could remove. Try each fix on the examples you found: which ones would it have helped, and what would it have made worse? Ask me before you build anything.
```

Matt Pocock's [/retro](https://github.com/mattpocock/skills/blob/main/skills/engineering/retro/SKILL.md) is worth reading too. It looks back at one session and suggests what to improve, and when I tested both on a problem from a single session, it was faster and cheaper than mine, though mine also saved a test case and had the result checked. Mine starts from a question and goes through many sessions. The useful parts came from things I kept asking about my own projects, so I'd start yours from the questions you keep asking.

I don't run it on a schedule. Sometimes I come back to a tool after three days, sometimes after a month or a big change. And when a session has just used something new, I ask the agent before I close it:

> If there is one thing you could improve about the tool I asked you to use, what would help you the most?
