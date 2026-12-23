import { Figure } from "@/components/figures/figure";
import { sketch } from "@/components/figures/sketch";
import type { ReactNode } from "react";

export const ToolLoop = () => (
  <Figure>
    {sketch(
      {
        alt: "Read past sessions, change the tool, replay a real task. If it is no better, change it again. If it is better, keep it and start over next week.",
        height: 200,
      },
      ({ box, arrow }) => {
        box("read", 3, 3, 120, 56, "Read past\nsessions");
        box("change", 221, 3, 120, 56, "Change\nthe tool");
        box("replay", 221, 141, 120, 56, "Replay a\nreal task", { fill: true });
        box("keep", 3, 141, 120, 56, "Keep it");
        arrow("read", "change", "friction");
        arrow("change", "replay", undefined, { shift: 32 });
        arrow("replay", "change", "no better", { shift: -12, side: "left" });
        arrow("replay", "keep", "better");
        arrow("keep", "read", "next week");
      },
    )}
  </Figure>
);

export const LostReply = () => (
  <Figure caption="The worker did its job. The queue never heard about it.">
    {sketch(
      {
        alt: "The app gives a job to the queue, and the queue gives it to a worker. The worker sends the email, but its reply to the queue is lost.",
        height: 190,
      },
      ({ box, arrow }) => {
        // Named once, so the row and column can move without redoing the rest.
        const [left, right, top, bottom] = [3, 217, 3, 137];
        box("app", left, top, 124, 50, "App");
        box("queue", right, top, 124, 50, "Queue");
        box("worker", right, bottom, 124, 50, "Worker", { fill: true });
        box("email", left, bottom, 124, 50, "Email service");
        arrow("app", "queue", "job");
        arrow("queue", "worker", "job", { shift: -26, side: "left" });
        arrow("worker", "queue", "done", { shift: 10, lost: true });
        arrow("worker", "email", "send");
      },
    )}
  </Figure>
);

const Order = ({ name, children }: { name: string; children: ReactNode }) => (
  <p className="flex justify-between gap-4 rounded-md border px-3 py-2">
    <span>{name}</span>
    <span className="text-muted-foreground">{children}</span>
  </p>
);

const choices = [
  { value: "new", label: "Send a new order" },
  { value: "same", label: "Repeat the same order number" },
];

export const RetryChoice = () => (
  <Figure caption="The first reply was lost, so the phone tries again.">
    <fieldset className="group mx-auto max-w-sm">
      <legend className="sr-only">What the phone does when it tries again</legend>
      <div className="mb-3 flex flex-wrap justify-center gap-1">
        {choices.map(({ value, label }) => (
          <label
            key={value}
            className="cursor-pointer rounded-md border px-3 py-1.5 active:bg-muted has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              name="retry-choice"
              value={value}
              defaultChecked={value === "new"}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
      <div className="hidden space-y-2 group-has-[[value=new]:checked]:block">
        <Order name="Order 41">one latte</Order>
        <Order name="Order 42">one latte</Order>
        <p className="text-center font-medium">Two lattes. The café can't tell it was a retry.</p>
      </div>
      <div className="hidden space-y-2 group-has-[[value=same]:checked]:block">
        <Order name="Order 41">one latte</Order>
        <Order name="Order 41 again">already made</Order>
        <p className="text-center font-medium">One latte. The café has seen that number.</p>
      </div>
    </fieldset>
  </Figure>
);

export const Prediction = () => (
  <Figure>
    <div className="mx-auto max-w-sm rounded-lg border px-4 py-3">
      <p className="mb-2">
        Pages 30 to 38 are in use, and the array for 30 to 39 exists. What does adding page 39 cost?
      </p>
      <details>
        <summary className="cursor-pointer text-primary active:text-foreground">Check</summary>
        <p className="mt-2">One slot in an array that is already there. Nothing new is created.</p>
      </details>
    </div>
  </Figure>
);

const slotsLabel = (slots: number) => `${slots} ${slots === 1 ? "slot" : "slots"}`;

/** Reads that missed, by cache size. `misses[n]` is the count with room for n keys. */
export const MissChart = ({ misses, reads }: { misses: number[]; reads: number }) => (
  <Figure
    alt={misses
      .map((count, slots) => `${slotsLabel(slots)}: ${count} of ${reads} reads missed.`)
      .join(" ")}
    caption={`Reads that missed, of ${reads}, by the size of the cache.`}
  >
    <div className="space-y-2">
      {misses.map((count, slots) => (
        <div key={slots} className="grid grid-cols-[4rem_1fr_1.5rem] items-center gap-2">
          <span className="text-muted-foreground">{slotsLabel(slots)}</span>
          <div
            style={{ width: `${(count / reads) * 100}%` }}
            className="h-5 rounded-sm border border-primary/40 bg-primary/18"
          />
          <span className="tabular-nums">{count}</span>
        </div>
      ))}
    </div>
  </Figure>
);
