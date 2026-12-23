import { Figure } from "@/components/figures/figure";

const SLOTS = Array.from({ length: 10 }, (_, slot) => slot);
const IN_USE = "bg-primary/18 print:[print-color-adjust:exact]";

/** The arrays that hang off the root: which root entry, and what each slot says. */
const arrays = [
  { root: 0, label: "pages 0–9", used: { 2: "2" }, exists: true },
  { root: 3, label: "pages 30–39", used: { 7: "37", 8: "38" }, asked: { 9: "39?" }, exists: true },
  { root: 8, label: "pages 80–89, no array yet", used: {}, asked: { 7: "87?" }, exists: false },
] as {
  root: number;
  label: string;
  used: Record<number, string>;
  asked?: Record<number, string>;
  exists: boolean;
}[];

export const PageTable = () => (
  <Figure
    alt="A root array with ten entries. Entry 0 points to an array where page 2 is in use. Entry 3 points to an array where pages 37 and 38 are in use, and the slot for page 39 is empty. Entry 8 is empty, so page 87 has no array yet."
    caption="Each filled slot holds the location of that page in memory. What has to change to add page 39? And page 87?"
  >
    <div className="grid auto-rows-[minmax(1.75rem,auto)] grid-cols-[2rem_1.75rem_1fr] text-[0.8125rem] tabular-nums">
      <span className="col-start-1 row-start-1 grid place-items-center text-muted-foreground">
        root
      </span>
      {SLOTS.map((slot) => {
        const used = arrays.some(({ root, exists }) => root === slot && exists);
        return (
          <span
            key={slot}
            style={{ gridRow: slot + 2 }}
            className={`col-start-1 -mb-px grid place-items-center border font-mono ${used ? IN_USE : "text-muted-foreground"}`}
          >
            {slot}
          </span>
        );
      })}
      {arrays.map(({ root, label, used, asked, exists }) => (
        <div key={root} style={{ gridRow: root + 2 }} className="contents">
          <span
            style={{ gridRow: root + 2 }}
            className="col-start-2 grid place-items-center text-muted-foreground"
          >
            {exists ? "→" : "⇢"}
          </span>
          <div
            style={{ gridRow: root + 2 }}
            className={`col-start-3 -mb-px grid grid-cols-10 font-mono ${exists ? "" : "border-dashed [&>*]:border-dashed"}`}
          >
            {SLOTS.map((slot) => (
              <span
                key={slot}
                className={`-mr-px grid place-items-center border text-xs tracking-tighter ${used[slot] ? IN_USE : ""}`}
              >
                {used[slot] ?? asked?.[slot]}
              </span>
            ))}
          </div>
          <span
            style={{ gridRow: root + 3 }}
            className="col-start-3 self-center text-muted-foreground"
          >
            {label}
          </span>
        </div>
      ))}
    </div>
  </Figure>
);

const Signature = ({ children }: { children: string }) => (
  <code className="rounded-sm bg-primary/15 box-decoration-clone px-1 py-0.5 font-mono text-[0.8125rem]">
    {children}
  </code>
);

const Heading = ({ children }: { children: string }) => (
  <p className="mb-1.5 text-[0.8125rem] font-medium text-muted-foreground">{children}</p>
);

/**
 * The line runs from the note, past my question, to the answer: the agent got
 * the function from my notes, not from me. The words are real text in reading
 * order, so the figure has no `alt`.
 */
export const NotesRecalled = () => (
  <Figure>
    <div className="relative isolate space-y-6 text-[0.9375rem]/normal">
      <div className="absolute top-8 bottom-0 left-4 -z-10 border-l-2 border-primary" />
      <div className="w-fit rounded-lg border border-primary bg-background px-4 py-3">
        <Heading>My notes, a week earlier</Heading>
        <del className="opacity-70">
          <Signature>translate(virtualAddress)</Signature>
        </del>
        <span className="sr-only"> changed to </span>
        <br />
        <Signature>translate(addressSpace, virtualAddress)</Signature>
      </div>
      <div className="ml-14 rounded-2xl rounded-tr-sm bg-muted px-4 py-3">
        <Heading>Me, in a new session</Heading>
        <p>
          I was reading about how vLLM manages memory. It splits it into fixed-size blocks, and each
          request keeps a table of the blocks it uses, so they don't have to reserve a big chunk for
          each request up front. This feels like something we covered in CSAPP, but I'm fuzzy on it.
          What does this connect to?
        </p>
      </div>
      <div className="relative pl-10">
        {/* Turns the line into the answer, and covers what is left of it below. */}
        <div className="absolute top-2.5 bottom-0 left-0 w-8 bg-background" />
        <div className="absolute top-2.5 left-4 w-4 border-t-2 border-primary" />
        <Heading>Agent</Heading>
        <p>
          This is Chapter 9, virtual memory. There's a good starting point in your notes. You
          revised your own mental model from <Signature>translate(virtualAddress)</Signature> to{" "}
          <Signature>translate(addressSpace, virtualAddress)</Signature>, and that transfers almost
          directly to vLLM. A request is like a process, and its block table is like a page table.
        </p>
      </div>
    </div>
  </Figure>
);
