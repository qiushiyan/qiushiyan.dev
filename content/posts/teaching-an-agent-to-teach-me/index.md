---
title: Teaching an Agent to Teach Me
slug: teaching-an-agent-to-teach-me
date: "2026-12-23"
description: |
  Two weeks with a systems textbook, a coding agent and a very long notes file.
tags:
  - Learning
  - LLM
headings:
- title: "Learning networking"
  slug: learning-networking
  depth: 2
- title: "Page tables"
  slug: page-tables
  depth: 2
- title: "Changing CLAUDE.md"
  slug: changing-claudemd
  depth: 2
- title: "What goes in my notes"
  slug: what-goes-in-my-notes
  depth: 2
- title: "Looking back"
  slug: looking-back
  depth: 2
---

I've been a professional programmer for more than five years. I've built some fairly complicated projects in several languages, run them in the cloud, and I'm picky about how things are designed. But I don't come from a CS background, and I never sat down to learn the things CS students are taught in their first couple of years. I thought it would be fun to go back and connect what I do at work to those basics.

I'm curious, mostly. Learning something new keeps me motivated in a way that asking an agent questions on demand doesn't. It also helps me question what an agent suggests. Suppose I ask how to speed up a page and it suggests reading from a database replica. I'd want to know whether a user could update their profile, refresh, and still see the old one. I don't need to know how to implement replication to ask that, but I do need to know that a replica can lag behind the main database.

So in December I spent about two weeks on *Computer Systems: A Programmer's Perspective* (CSAPP), a thick textbook about how programs actually run. I barely read it. Mostly I had a coding agent read a chapter and talk me through it, and I asked it to take notes as we went.

One evening I spent several hours trying to understand page tables. Near the end I told the agent I was only copying its steps. About twenty minutes later it wrote in the notes that my mental model was "solid". We had skipped some bit arithmetic on purpose, and the notes said so. They didn't say that I still couldn't explain why a page table is designed the way it is. I only found out because I asked another agent to read our conversations the next day.

## Learning networking {#learning-networking}

I don't have the patience to go through a textbook page by page. Usually I skim the start of a chapter, ask the agent which parts matter, and start asking questions. For networking, which I've only just started, I first watched two introductory videos and wrote down whatever confused me:

``` md
#| filename: questions-along-the-way.md
- I don't understand what a socket actually is.
- I never dug into the relationship between REST and HTTP, even though I've built so many RESTful APIs.
- What is "RPC", and which layer does it exist in? Does it compare to REST or HTTP?
- My most basic mental model: the layers are about how close your devices are. Layer 1 is a cable between two laptops in the same room.
```

I gave this file to the agent, together with the video transcripts, the chapter and my earlier notes. It started with my idea about distance:

> Two laptops sitting next to each other, connected by a single Ethernet cable, can still use HTTP, TCP, IP and Ethernet together.

For sockets, it went back to something from the previous chapter. Every process keeps a table of its open files, and the number you pass to `read` or `write` is an index into that table. A socket is one more kind of entry, next to regular files and pipes.

## Page tables {#page-tables}

Programs use virtual addresses, and something has to translate them into real locations in memory. I thought that if you had a virtual address, you could do some bit arithmetic and get the physical one. Then, while watching a video, I realized that two processes can use the same virtual address for completely different data. If translation is a function, it needs another argument:

``` js
translate(virtualAddress)
translate(addressSpace, virtualAddress)
```

Each process has its own page table, and that's where the mapping is stored. What I didn't get was how the table itself is built. A single array with an entry for every possible page would be huge, even for a tiny program, so it's split into many small arrays that form a tree. The agent wrote this in JavaScript, drew the tree and walked me through a lookup.

At one point I asked whether a four-level page table was just four arrays connected by three `if` statements. I'd missed that each level can contain many arrays. The agent's reply was, "Completely correct! You couldn't have put the essence any better!"

Here's how that evening ended up in my notes, shortened:

<my-steps>

#### December 15, 11:42 pm: what I told the agent

I'm just copying your steps. I can find things in the tree, but if you asked me to explain the details, I still couldn't.

#### December 16, 12:01 am: what it wrote in my notes

Mental model: **solid**. Bit arithmetic skipped on purpose.

#### December 16, 11:16 pm: after another agent read the conversation

Can look up an address with guidance. Building the tree is **still fuzzy**.

</my-steps>

The second agent went back to the small version, with ten entries per array. This time I was the one designing the operating system, and it asked me what adding a page would cost.

A page is a fixed-size block of memory. In this version, the first digit of a page number says which array to look in, and the second says which slot. An array only gets created when a page in it is needed.

<figure class="image">
<svg viewBox="0 0 412 292" role="img" style="width:100%;max-width:30rem;height:auto" aria-label="A root array with ten entries. Entry 0 points to an array where page 2 is in use. Entry 3 points to an array where pages 37 and 38 are in use, and the slot for page 39 is empty. Entry 8 is empty, so page 87 has no array yet.">
<text x="55.0" y="20" style="font-size:12px;fill:var(--color-muted-foreground);text-anchor:middle">root</text>
<rect x="40" y="34" width="30" height="25" style="fill:color-mix(in srgb, var(--color-primary) 18%, transparent);stroke:var(--color-border)"/>
<text x="55.0" y="51" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle">0</text>
<rect x="40" y="59" width="30" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="55.0" y="76" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle;fill:var(--color-muted-foreground)">1</text>
<rect x="40" y="84" width="30" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="55.0" y="101" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle;fill:var(--color-muted-foreground)">2</text>
<rect x="40" y="109" width="30" height="25" style="fill:color-mix(in srgb, var(--color-primary) 18%, transparent);stroke:var(--color-border)"/>
<text x="55.0" y="126" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle">3</text>
<rect x="40" y="134" width="30" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="55.0" y="151" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle;fill:var(--color-muted-foreground)">4</text>
<rect x="40" y="159" width="30" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="55.0" y="176" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle;fill:var(--color-muted-foreground)">5</text>
<rect x="40" y="184" width="30" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="55.0" y="201" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle;fill:var(--color-muted-foreground)">6</text>
<rect x="40" y="209" width="30" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="55.0" y="226" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle;fill:var(--color-muted-foreground)">7</text>
<rect x="40" y="234" width="30" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="55.0" y="251" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle;fill:var(--color-muted-foreground)">8</text>
<rect x="40" y="259" width="30" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="55.0" y="276" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle;fill:var(--color-muted-foreground)">9</text>
<path d="M74 46.5H124m-5 -4l5 4l-5 4" style="fill:none;stroke:var(--color-muted-foreground)"/>
<rect x="132" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="159" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="186" y="34" width="27" height="25" style="fill:color-mix(in srgb, var(--color-primary) 18%, transparent);stroke:var(--color-border)"/>
<text x="199.5" y="51" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle">2</text>
<rect x="213" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="240" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="267" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="294" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="321" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="348" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="375" y="34" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="132" y="75" style="font-size:12px;fill:var(--color-muted-foreground)">pages 0–9</text>
<path d="M74 121.5H124m-5 -4l5 4l-5 4" style="fill:none;stroke:var(--color-muted-foreground)"/>
<rect x="132" y="109" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="159" y="109" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="186" y="109" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="213" y="109" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="240" y="109" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="267" y="109" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="294" y="109" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<rect x="321" y="109" width="27" height="25" style="fill:color-mix(in srgb, var(--color-primary) 18%, transparent);stroke:var(--color-border)"/>
<text x="334.5" y="126" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle">37</text>
<rect x="348" y="109" width="27" height="25" style="fill:color-mix(in srgb, var(--color-primary) 18%, transparent);stroke:var(--color-border)"/>
<text x="361.5" y="126" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle">38</text>
<rect x="375" y="109" width="27" height="25" style="fill:none;stroke:var(--color-border)"/>
<text x="388.5" y="126" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle">39?</text>
<text x="132" y="150" style="font-size:12px;fill:var(--color-muted-foreground)">pages 30–39</text>
<path d="M74 246.5H124m-5 -4l5 4l-5 4" style="fill:none;stroke:var(--color-muted-foreground);stroke-dasharray:3 3"/>
<rect x="132" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<rect x="159" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<rect x="186" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<rect x="213" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<rect x="240" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<rect x="267" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<rect x="294" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<rect x="321" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<text x="334.5" y="251" style="font-family:var(--font-mono);font-size:12px;fill:var(--color-foreground);text-anchor:middle">87?</text>
<rect x="348" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<rect x="375" y="234" width="27" height="25" style="fill:none;stroke:var(--color-border);stroke-dasharray:3 3"/>
<text x="132" y="275" style="font-size:12px;fill:var(--color-muted-foreground)">pages 80–89, no array yet</text>
</svg>
<figcaption>Each filled slot holds the location of that page in memory. What has to change to add page 39? And page 87?</figcaption>
</figure>

Page 39 only needs an empty slot to be filled in, because the array for pages 30 to 39 already exists. Page 87 needs a new array. With ten entries of 8 bytes each, that's 80 more bytes for the page table.

This time I worked it out myself. Then it switched to 512 entries per array, the size x86-64 uses, and asked about two programs that each use 100 pages. One uses pages 0 to 99, and the other uses every 512th page. The first fits in one of these small arrays, and the second needs 100 of them.

I had also switched models that day and slept on it, so I can't say how much of this was better teaching. The day after, I asked for a recap of the whole tree anyway.

## Changing CLAUDE.md {#changing-claudemd}

The instructions I started with assumed I would read the book:

``` md
#| filename: CLAUDE.md, day 1
He reads the PDF himself. Your part: answer his questions about one passage at a time, keep his running notes, and write small Rust programs that make a section concrete.

- Append; never reorganise or split it into files.
```

About a week later I asked an agent to look back over our conversations:

> Go through my past sessions, particularly where I commented on how you explain things. How can we make the notes and the way we talk better? Discuss it with me.

Both of these instructions were out of date. I had stopped reading the PDF, and I kept asking it to reorganize the notes.

It could only find what I had actually said, so I've got into the habit of telling the agent how I'd like something explained, even when it's quicker to say "I don't get it". This is from a session about how an operating system keeps track of open files. It's shortened and translated, since I mostly talk to agents in Chinese:

<my-chat title="December 14">

<my-message from="agent">

Suppose the kernel had only two tables. Where would it keep your current position in a file? Not in the file's table, because two programs reading the same file would move each other's position. Not in the process's table either, because…

</my-message>

<my-message from="me">

This step isn't clear. Don't start with counterexamples. First explain what the three tables are, then show them in simplified code, then how they work. Counterexamples can come last.

</my-message>

</my-chat>

It redid the explanation in that order, and I didn't need the counterexamples anymore.

The page table evening added a rule too:

``` md
#| filename: CLAUDE.md, now
Record what he can explain, follow with guidance or independently predict. Reserve `solid` for a specific demonstrated skill. ... Permission to move on says nothing about mastery.
```

The agent doesn't always read me correctly. When I had one compare two models as teachers, it counted long replies as a weakness. Then it showed me three pairs of answers, and I picked the long one every time. I'm often the one telling it to slow down, but I don't mind length. When I know little about a subject, it's easier to follow if all the small steps are there. So now I prefer to have the agent interview me before it changes the instructions, a bit like Matt Pocock's [grill-me](https://aihero.dev/my-grill-me-skill-has-gone-viral) prompt.

The models differ too. I started with Neon, which is a solid model, but it repeated itself and praised me too easily. I ended up with GPT-6.3 Astra at medium effort because it builds things up step by step. Opus 5.6 gave me shorter, more direct answers, and someone who already knows the subject may well prefer that.

## What goes in my notes {#what-goes-in-my-notes}

If I come back in two years, I won't be asking what I studied on a particular date. I'll open a new session, say I ran into something, and ask how I learned it the first time. So the notes are written for the agent. For each topic they record what made it click, what I got wrong, and what I still can't explain.

One mistake shows up again and again. On December 9 I asked why data has to start at certain addresses. I asked again on the 12th and on the 13th. On the 17th I decided that two addresses were on the same page because they were less than 1,024 bytes apart. But memory is divided into fixed blocks counted from zero. Bytes 63 and 64 are neighbors, and they're in different 64-byte blocks. I told the agent it was strange that I still hadn't built this intuition, and now the notes have that exact example to try on me next time.

To test what the notes could bring back, I set up a question about vLLM, a server for running LLMs, and asked it in a new session. This is a shortened version:

<my-chat title="A test in a new session">

<my-message from="me">

I was reading about how vLLM manages memory. It splits it into fixed-size blocks, and each request keeps a table of the blocks it uses, so they don't have to reserve a big chunk for each request up front. This feels like something we covered in CSAPP, but I'm fuzzy on it. What does this connect to?

</my-message>

<my-message from="agent">

This is Chapter 9, virtual memory. There's a good starting point in your notes. You revised your own mental model from `translate(virtualAddress)` to `translate(addressSpace, virtualAddress)`, and that transfers almost directly to vLLM. A request is like a process, and its block table is like a page table.

</my-message>

</my-chat>

I hadn't mentioned the `translate` function. I had come up with it during that video the week before.

## Looking back {#looking-back}

I had to work out how I like things explained before I could ask for it. On the page table evening I asked for the example in JavaScript, then for a drawing of the tree, and then I'd had enough for the day. The next evening we picked up from the part I didn't understand. I liked being able to interrupt like that, and to say that an example made no sense to me.

I don't expect to remember every detail of virtual memory. The notes can keep those. But they only help if I know what to ask about, and that part has to stay in my head. I'm not planning to write an operating system. I care about how databases and distributed systems are designed, and I want to be able to judge those designs for myself.

For now I'm on networking, and the agent has left me with a question I haven't answered yet.

Can two servers on the same machine both listen on port 3000?
