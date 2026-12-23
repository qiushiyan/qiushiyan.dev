import { Figure } from "@/components/figures/figure";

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
