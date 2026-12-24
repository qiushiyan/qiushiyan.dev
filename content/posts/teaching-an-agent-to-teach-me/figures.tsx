import { Figure } from "@/components/figures/figure";

import "./page-table.css";

const SLOTS = Array.from({ length: 10 }, (_, slot) => slot);
/** What one array takes: ten entries of 8 bytes each. */
const ARRAY_BYTES = SLOTS.length * 8;

/** The arrays that hang off the root: which root entry, and the pages each one holds. */
const arrays = [
  { root: 0, label: "pages 0–9", pages: [2] },
  { root: 3, label: "pages 30–39", pages: [37, 38], add: 39 },
  { root: 8, label: "pages 80–89", pages: [], add: 87, missing: true },
] as { root: number; label: string; pages: number[]; add?: number; missing?: boolean }[];

const CELL = "-mr-px grid place-items-center border text-xs tracking-tighter";

const size = (count: number) => `${count} arrays, ${count * ARRAY_BYTES} bytes`;

const Arrow = ({ className, dashed = false }: { className?: string; dashed?: boolean }) => (
  <svg
    viewBox="0 0 28 12"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`col-start-1 row-start-1 w-full ${className ?? ""}`}
  >
    <path
      className="shaft"
      d="M5 6H23"
      {...(dashed ? { strokeDasharray: "2 3.3" } : { pathLength: 1 })}
    />
    <path className="head" d="M19 2.5L23 6L19 9.5" pathLength={1} />
  </svg>
);

/** What is there before anything is added. The words under it say the rest. */
const PAGE_TABLE_ALT =
  "A root array with ten entries. Entry 0 points to an array where page 2 is in use. Entry 3 points to an array where pages 37 and 38 are in use, and the slot for page 39 is empty. Entry 8 is empty, so page 87 has no array yet.";

export const PageTable = () => (
  <Figure caption="Each filled slot holds the location of that page in memory. What has to change to add page 39? And page 87?">
    <fieldset className="page-table">
      <legend className="sr-only">Pages to add to the page table</legend>
      <div
        role="img"
        aria-label={PAGE_TABLE_ALT}
        className="grid auto-rows-[minmax(1.75rem,auto)] grid-cols-[2rem_1.75rem_1fr] text-[0.8125rem] tabular-nums"
      >
        <span className="col-start-1 row-start-1 grid place-items-center text-muted-foreground">
          root
        </span>
        {SLOTS.map((slot) => {
          const array = arrays.find(({ root }) => root === slot);
          return (
            <span
              key={slot}
              style={{ gridRow: slot + 2 }}
              className={`col-start-1 -mb-px grid border font-mono ${array ? `root-${slot}` : "text-muted-foreground"}`}
            >
              <span
                className={`grid place-items-center ${array ? "used" : ""} ${array?.missing ? "fill" : ""}`}
              >
                {slot}
              </span>
            </span>
          );
        })}
        {arrays.map(({ root, label, pages, add, missing }) => (
          <div key={root} className="contents">
            <span
              style={{ gridRow: root + 2 }}
              className="col-start-2 grid items-center text-muted-foreground"
            >
              <Arrow dashed={missing} className={missing ? "unless-87" : ""} />
              {missing && <Arrow className="new-arrow" />}
            </span>
            <div
              style={{ gridRow: root + 2 }}
              className={`relative col-start-3 -mb-px grid grid-cols-10 font-mono page-${add}`}
            >
              {SLOTS.map((slot) => {
                const page = root * 10 + slot;
                const asked = page === add;
                return (
                  <span
                    key={slot}
                    className={`${CELL} ${missing ? "border-dashed" : ""} ${pages.includes(page) ? "used" : ""} ${asked && !missing ? "used fill" : ""}`}
                  >
                    {pages.includes(page) && page}
                    {asked && (
                      <span>
                        {page}
                        <span className={`unless-${add}`}>?</span>
                      </span>
                    )}
                  </span>
                );
              })}
              {missing && (
                <div className="new-array absolute inset-0 grid grid-cols-10 bg-background">
                  {SLOTS.map((slot) => (
                    <span
                      key={slot}
                      className={`${CELL} ${root * 10 + slot === add ? "used fill" : ""}`}
                    >
                      {root * 10 + slot === add && add}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <span
              style={{ gridRow: root + 3 }}
              className="col-start-3 self-center text-muted-foreground"
            >
              {label}
              {missing && <span className="unless-87">, no array yet</span>}
              {missing && <span className="if-87">, a new array</span>}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex flex-wrap gap-2">
          {arrays.map(
            ({ add }) =>
              add && (
                <label
                  key={add}
                  className="cursor-pointer rounded-md border px-3 py-1.5 transition-colors select-none hover:bg-muted active:bg-muted has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
                >
                  <input type="checkbox" value={add} className="sr-only" />
                  Add page {add}
                </label>
              ),
          )}
        </div>
        <p role="status" className="text-muted-foreground tabular-nums">
          Page table:{" "}
          <span className="unless-87">
            <span className="if-39">still </span>
            {size(arrays.length)}
          </span>
          <span className="if-87 font-medium text-foreground">{size(arrays.length + 1)}</span>
        </p>
      </div>
    </fieldset>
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
