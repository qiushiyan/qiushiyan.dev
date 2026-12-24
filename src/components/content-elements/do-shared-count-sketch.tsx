import { sketch } from "@/components/figures/sketch";

const HEIGHT = 156;
const ROW = 66;
const PERSON = { x: 3, width: 90 };
const WORKER = { x: 137, width: 76 };
const OBJECT = { x: 257, width: 84 };
/** Matches the gap the pen leaves between an arrow and its boxes. */
const GAP = 6;

const people = [
  { id: "tokyo", name: "Tokyo", y: 3 },
  { id: "paris", name: "Paris", y: HEIGHT - ROW - 3 },
];

const centre = ({ x, width }: { x: number; width: number }) => x + width / 2;
const between = (a: typeof PERSON, b: typeof PERSON, y: number) =>
  `M${a.x + a.width + GAP} ${y}H${b.x - GAP}`;

/**
 * The still drawing. An empty second line leaves room for a number, which is
 * in the worker or in the object. The boxes are seeded by name, so the two
 * drawings share every stroke they have in common.
 */
const Drawing = ({ shared }: { shared: boolean }) =>
  sketch(
    {
      alt: shared
        ? "Tokyo and Paris each reach a worker of their own, and both workers ask the same Durable Object, which holds the count."
        : "Tokyo and Paris each reach a worker of their own, and each worker holds a count.",
      height: HEIGHT,
    },
    ({ box, arrow }) => {
      if (shared)
        box("object", OBJECT.x, 3, OBJECT.width, HEIGHT - 6, "Durable\nObject\n ", { fill: true });
      for (const { id, name, y } of people) {
        const worker = `${id} worker`;
        box(id, PERSON.x, y, PERSON.width, ROW, `${name}\n `);
        box(worker, WORKER.x, y, WORKER.width, ROW, shared ? "worker" : "worker\n ", {
          fill: !shared,
        });
        arrow(id, worker);
        if (shared) arrow(worker, "object");
      }
    },
  );

/** Both drawings, and over them what changes: the numbers, and the ways a request goes. */
export const SharedCountSketch = () => (
  <>
    <div className="when-shared">
      <Drawing shared />
    </div>
    <div className="when-apart">
      <Drawing shared={false} />
    </div>
    <svg className="live" aria-hidden="true" viewBox={`0 0 344 ${HEIGHT}`}>
      {people.map(({ id, y }) => {
        const middle = y + ROW / 2;
        return (
          <g key={id} data-place={id}>
            <path data-leg="worker" d={between(PERSON, WORKER, middle)} />
            <path data-leg="object" d={between(WORKER, OBJECT, middle)} />
            <text data-seen x={centre(PERSON)} y={middle + 16} />
            <text data-count className="when-apart" x={centre(WORKER)} y={middle + 17} />
          </g>
        );
      })}
      <text data-count="object" className="when-shared" x={centre(OBJECT)} y={HEIGHT / 2 + 36} />
    </svg>
  </>
);
