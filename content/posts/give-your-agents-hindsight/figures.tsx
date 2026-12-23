import { Figure } from "@/components/figures/figure";
import { sketch } from "@/components/figures/sketch";
import type { ReactNode } from "react";

export const ModelAndContext = () => (
  <Figure>
    {sketch(
      {
        alt: "Model plus context equals output. Context is circled, with a note that it is the part we control.",
        height: 122,
      },
      ({ box, text, line }) => {
        box("model", 3, 24, 80, 44, "model", { color: "muted" });
        text(98, 46, "+", { size: 20, color: "muted" });
        box("context", 113, 8, 118, 76, "context", {
          round: true,
          fill: true,
          color: "accent",
          size: 19,
        });
        text(246, 46, "=", { size: 20, color: "muted" });
        box("output", 261, 24, 80, 44, "output", { color: "muted" });
        line(172, 87, 172, 98, { color: "accent" });
        text(172, 110, "the part we control");
      },
    )}
  </Figure>
);

export const ContextSources = () => (
  <Figure>
    {sketch(
      {
        alt: "What goes into context. The obvious ones: the system prompt, CLAUDE.md, your messages and your code. Easy to forget: tool descriptions, help pages, command output, error messages, docs it looks up and reports from other agents.",
        height: 330,
      },
      ({ box, text, arrow }) => {
        const obvious = ["system\nprompt", "CLAUDE.md", "your\nmessages", "your\ncode"];
        const forgotten = [
          "tool\ndescriptions",
          "help\npages",
          "command\noutput",
          "error\nmessages",
          "docs it\nlooks up",
          "reports from\nother agents",
        ];
        const [top, row, height] = [32, 50, 42];
        box("context", 134, top, 76, row * 6 - 8, "context", {
          fill: true,
          color: "accent",
          size: 19,
        });

        text(3, top + row - 16, "the obvious ones", { size: 15, color: "muted", align: "start" });
        obvious.forEach((name, i) => {
          box(name, 3, top + row * (i + 1), 98, height, name, { size: 15, color: "muted" });
          arrow(name, "context");
        });

        text(341, 14, "easy to forget", { size: 15, align: "end" });
        forgotten.forEach((name, i) => {
          box(name, 243, top + row * i, 98, height, name, { size: 15, color: "accent" });
          arrow(name, "context");
        });
      },
    )}
  </Figure>
);

/** When the test failed, as a share of the review. Every bar and the red line follow it. */
const FAILED_AT = 40;

const Bar = ({
  from = 0,
  to = 100,
  kind,
  children,
}: {
  from?: number;
  to?: number;
  kind: "running" | "waiting" | "acting";
  children: ReactNode;
}) => (
  <div
    // A label that spans the red line sits after it.
    style={{
      left: `${from}%`,
      width: `${to - from}%`,
      paddingLeft: from < FAILED_AT && to > FAILED_AT ? `${FAILED_AT}%` : undefined,
    }}
    className={`absolute inset-y-0 grid place-items-center rounded-sm border px-1.5 text-center leading-tight text-balance ${
      {
        running: "border-border",
        waiting: "border-dashed border-border text-muted-foreground",
        acting: "border-primary/40 bg-primary/18 font-medium",
      }[kind]
    }`}
  >
    {children}
  </div>
);

/** One row on the time axis, with its own piece of the red line, so the line never crosses a heading. */
const Lane = ({ label, children }: { label?: string; children: ReactNode }) => (
  <div className="grid grid-cols-[3.25rem_1fr] items-center">
    <span className="text-muted-foreground">{label}</span>
    <div className="relative h-10">
      {children}
      <div
        style={{ left: `${FAILED_AT}%` }}
        className="absolute -inset-y-1 border-l border-dashed border-destructive"
      />
    </div>
  </div>
);

const Version = ({ title, then }: { title: string; then?: string }) => (
  <div className="mt-3">
    <p className="mb-1.5 pl-[3.25rem] font-semibold">{title}</p>
    <Lane>
      <Bar kind="waiting" to={then ? FAILED_AT : 100}>
        wait
      </Bar>
      {then && (
        <Bar kind="acting" from={FAILED_AT}>
          {then}
        </Bar>
      )}
    </Lane>
  </div>
);

export const TestTimeline = () => (
  <Figure
    alt="A test fails while a code review is still running. The tool told the agent to wait until the review finished. The agent waited only until the test failed, then read the log and fixed the test. The tool now stops waiting at the first failure and passes on the log."
    caption="The dotted line marks when the test failed."
  >
    <div className="space-y-2">
      <Lane label="tests">
        <Bar kind="running" to={FAILED_AT}>
          running
        </Bar>
        <span
          style={{ left: `${FAILED_AT}%` }}
          className="absolute inset-y-0 flex items-center pl-2 text-destructive"
        >
          ✕ one failed
        </span>
      </Lane>
      <Lane label="review">
        <Bar kind="running">running</Bar>
      </Lane>
    </div>
    <Version title="What my tool said" />
    <Version title="What the agent did" then="read the log, fix the test" />
    <Version title="What my tool does now" then="pass on the failure" />
  </Figure>
);

const Runs = ({ title, checked, total }: { title: string; checked: number; total: number }) => (
  <div>
    <p className="mb-2 flex justify-between gap-4">
      <span className="font-semibold">{title}</span>
      <span className="shrink-0 text-muted-foreground tabular-nums">
        {checked} of {total} runs
      </span>
    </p>
    <div className="flex flex-wrap gap-1">
      {Array.from({ length: total }, (_, run) => (
        <span
          key={run}
          className={`size-5 rounded-sm border print:[print-color-adjust:exact] ${run < checked ? "border-primary bg-primary" : "border-border"}`}
        />
      ))}
    </div>
  </div>
);

export const CheckRuns = () => (
  <Figure
    alt="Told to check its own writing, the agent did so in 1 of 13 runs. With a second agent doing the check, it happened in 33 of 33 runs."
    caption="Each square is one test run. A filled square means the check happened."
  >
    <div className="space-y-5">
      <Runs title="Check your own writing before you finish" checked={1} total={13} />
      <Runs title="Give it to a second agent to check" checked={33} total={33} />
    </div>
  </Figure>
);
