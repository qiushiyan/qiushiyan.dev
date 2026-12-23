import { readFileSync } from "node:fs";
import * as fontkit from "fontkit";
import rough from "roughjs";
import type { ReactNode } from "react";
import type { Drawable, Options } from "roughjs/bin/core";

import "@fontsource/comic-neue/latin-700.css";

/*
  Hand-drawn figures, rendered to SVG at build: Rough.js draws the strokes and
  no script reaches the page. You choose every position; nothing here lays out
  or routes. What it does is check: `sketch` throws, and the build stops, when
  text is cut off, too wide for its box or crossed by a line, or when boxes
  overlap or an arrow runs through one.
*/

const font = fontkit.create(
  readFileSync("node_modules/@fontsource/comic-neue/files/comic-neue-latin-700-normal.woff2"),
) as fontkit.Font;
const generator = rough.generator();

const colors = {
  ink: "var(--color-foreground)",
  muted: "var(--color-muted-foreground)",
  accent: "var(--color-primary)",
  lost: "var(--color-destructive)",
};
type Color = keyof typeof colors;
type Point = [x: number, y: number];
type Rect = { name: string; x: number; y: number; width: number; height: number };

const LINE_HEIGHT = 1.15;
/** Smaller text falls under 12px where a phone narrows the figure, as inside `<my-steps>`. */
const MIN_TEXT = 14;
const ARROW = { gap: 6, head: 10, spread: 6 };

/** Strokes are seeded by name, so changing one shape doesn't redraw the others. */
const seedOf = (name: string) =>
  Array.from(name).reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 99_991, 7) + 1;

const widthOf = (text: string, size: number) =>
  (font.layout(text).advanceWidth / font.unitsPerEm) * size;

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

/** Whether the segment passes through the rectangle (Liang–Barsky clipping). */
const crosses = ([x1, y1]: Point, [x2, y2]: Point, rect: Rect) => {
  let [enter, leave] = [0, 1];
  const [dx, dy] = [x2 - x1, y2 - y1];
  for (const [p, q] of [
    [-dx, x1 - rect.x],
    [dx, rect.x + rect.width - x1],
    [-dy, y1 - rect.y],
    [dy, rect.y + rect.height - y1],
  ]) {
    if (p === 0 && q <= 0) return false;
    if (p < 0) enter = Math.max(enter, q / p);
    if (p > 0) leave = Math.min(leave, q / p);
  }
  return enter < leave;
};

const createPen = (width: number, height: number) => {
  const shapes: ReactNode[] = [];
  const boxes = new Map<string, Rect>();
  const labels: (Rect & { box?: string })[] = [];
  const strokes: { name: string; from: Point; to: Point }[] = [];

  const draw = (drawable: Drawable) => {
    const dash = drawable.options.strokeLineDash?.join(" ");
    for (const { d, stroke, strokeWidth } of generator.toPaths(drawable)) {
      shapes.push(
        <path
          key={shapes.length}
          d={d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(Number(n) * 10) / 10))}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          fill="none"
        />,
      );
    }
  };

  const pencil = (name: string, color: Color, dashed = false): Options => ({
    seed: seedOf(name),
    roughness: 0.7,
    strokeWidth: 1.4,
    stroke: colors[color],
    ...(dashed && { strokeLineDash: [6, 5], disableMultiStroke: true }),
  });

  type TextOptions = { size?: number; color?: Color; align?: "start" | "middle" | "end" };
  const write = (
    x: number,
    y: number,
    text: string,
    { size = 16, color = "ink", align = "middle" }: TextOptions,
    box?: string,
  ) => {
    const lines = text.split("\n");
    const name = lines.join(" ");
    if (size < MIN_TEXT)
      throw new Error(`Sketch: "${name}" is ${size}px; use ${MIN_TEXT} or more.`);
    const textWidth = Math.max(...lines.map((line) => widthOf(line, size)));
    const textHeight = lines.length * size * LINE_HEIGHT;
    const left = { start: x, middle: x - textWidth / 2, end: x - textWidth }[align];
    labels.push({
      name,
      box,
      x: left,
      y: y - textHeight / 2,
      width: textWidth,
      height: textHeight,
    });
    lines.forEach((line, i) => {
      const baseline = y + (i - (lines.length - 1) / 2) * size * LINE_HEIGHT + size * 0.33;
      shapes.push(
        <text
          key={shapes.length}
          x={x}
          y={Math.round(baseline * 10) / 10}
          textAnchor={align}
          fontSize={size}
          fill={colors[color]}
        >
          {line}
        </text>,
      );
    });
  };

  const boxNamed = (name: string) => {
    const rect = boxes.get(name);
    if (!rect) throw new Error(`Sketch: there is no box named "${name}".`);
    return rect;
  };

  const pen = {
    /** Text centred on a point, or starting or ending there. `\n` breaks the line. */
    text: (x: number, y: number, text: string, options: TextOptions = {}) =>
      write(x, y, text, options),

    /** A box with its label in the middle. Arrows find it by `name`. */
    box: (
      name: string,
      x: number,
      y: number,
      boxWidth: number,
      boxHeight: number,
      label = name,
      {
        fill = false,
        round = false,
        dashed = false,
        color = "ink",
        size,
      }: { fill?: boolean; round?: boolean; dashed?: boolean; color?: Color; size?: number } = {},
    ) => {
      if (boxes.has(name)) throw new Error(`Sketch: two boxes are named "${name}".`);
      boxes.set(name, { name, x, y, width: boxWidth, height: boxHeight });
      const options = {
        ...pencil(name, color, dashed),
        ...(fill && {
          fill: `color-mix(in srgb, ${colors.accent} 45%, transparent)`,
          fillStyle: "hachure",
          fillWeight: 1,
          hachureGap: 9,
        }),
      };
      const r = Math.min(10, boxHeight / 3);
      const [across, down] = [boxWidth - 2 * r, boxHeight - 2 * r];
      draw(
        round
          ? generator.ellipse(x + boxWidth / 2, y + boxHeight / 2, boxWidth, boxHeight, options)
          : generator.path(
              `M${x + r} ${y}h${across}q${r} 0 ${r} ${r}v${down}q0 ${r} ${-r} ${r}h${-across}q${-r} 0 ${-r} ${-r}v${-down}q0 ${-r} ${r} ${-r}z`,
              options,
            ),
      );
      if (label) {
        const labelColor = color === "accent" ? "ink" : color;
        write(x + boxWidth / 2, y + boxHeight / 2, label, { size, color: labelColor }, name);
      }
    },

    /** A plain line, such as an axis or a pointer to a note. */
    line: (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      { color = "ink", dashed = false }: { color?: Color; dashed?: boolean } = {},
    ) => {
      const name = `line from ${x1},${y1}`;
      strokes.push({ name, from: [x1, y1], to: [x2, y2] });
      draw(generator.line(x1, y1, x2, y2, pencil(name, color, dashed)));
    },

    /**
     * A straight arrow between two boxes that face each other. `shift` moves
     * it sideways, for two arrows between the same pair. `lost` stops it short
     * with a cross: something that was sent and never arrived.
     */
    arrow: (
      from: string,
      to: string,
      label?: string,
      {
        shift = 0,
        side = "right",
        lost = false,
      }: { shift?: number; side?: "left" | "right"; lost?: boolean } = {},
    ) => {
      const [a, b] = [boxNamed(from), boxNamed(to)];
      const name = `${from} → ${to}`;
      const rows = [Math.max(a.y, b.y), Math.min(a.y + a.height, b.y + b.height)];
      const columns = [Math.max(a.x, b.x), Math.min(a.x + a.width, b.x + b.width)];
      const across = rows[0] < rows[1];
      const [low, high] = across ? rows : columns;
      const middle = (low + high) / 2 + shift;
      if (!(middle > low && middle < high)) {
        throw new Error(`Sketch: "${name}" isn't straight. Line the boxes up, or shift it less.`);
      }
      const [aStart, aEnd] = across ? [a.x, a.x + a.width] : [a.y, a.y + a.height];
      const [bStart, bEnd] = across ? [b.x, b.x + b.width] : [b.y, b.y + b.height];
      const direction = aEnd <= bStart ? 1 : -1;
      const start = (direction > 0 ? aEnd : aStart) + direction * ARROW.gap;
      const reach = (direction > 0 ? bStart : bEnd) - direction * ARROW.gap;
      const end = lost ? start + (reach - start) * 0.6 : reach;
      const at = (along: number, off = 0): Point =>
        across ? [along, middle + off] : [middle + off, along];

      const color = lost ? "lost" : "ink";
      const solid = pencil(name, color);
      const { head, spread } = ARROW;
      strokes.push({ name, from: at(start), to: at(end) });
      draw(generator.line(...at(start), ...at(end), pencil(name, color, lost)));
      if (lost) {
        draw(generator.line(...at(end - spread, -spread), ...at(end + spread, spread), solid));
        draw(generator.line(...at(end - spread, spread), ...at(end + spread, -spread), solid));
      } else {
        const back = end - direction * head;
        draw(generator.linearPath([at(back, -spread), at(end), at(back, spread)], solid));
      }
      if (!label) return;
      if (across) write((start + reach) / 2, middle - 13, label, { size: 15, color });
      else {
        const [offset, align] = side === "left" ? ([-9, "end"] as const) : ([9, "start"] as const);
        write(middle + offset, (start + reach) / 2, label, { size: 15, color, align });
      }
    },
  };

  /** Everything that would ship a broken figure without an error. */
  const check = () => {
    const fail = (message: string) => {
      throw new Error(`Sketch: ${message}`);
    };
    const all = [...boxes.values(), ...labels];
    for (const { name, x, y, width: w, height: h } of all) {
      if (![x, y, w, h].every(Number.isFinite))
        fail(`"${name}" has a position that isn't a number.`);
      if (x < 0 || y < 0 || x + w > width || y + h > height) {
        const [left, right, top, bottom] = [x, x + w, y, y + h].map(Math.round);
        fail(
          `"${name}" is cut off: x ${left}–${right} of ${width}, y ${top}–${bottom} of ${height}.`,
        );
      }
    }
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) {
        if ("box" in b && b.box === a.name && boxes.get(a.name) === a) {
          if (b.width > a.width - 8 || b.height > a.height - 4) {
            fail(`"${b.name}" doesn't fit its box. Widen the box or break the line with \\n.`);
          }
        } else if (overlaps(a, b)) fail(`"${a.name}" overlaps "${b.name}".`);
      }
    });
    for (const { name, from, to } of strokes) {
      const points = [...from, ...to];
      if (!points.every(Number.isFinite)) fail(`"${name}" has a position that isn't a number.`);
      const inside = ([x, y]: Point) => x >= 0 && y >= 0 && x <= width && y <= height;
      if (!inside(from) || !inside(to)) fail(`"${name}" leaves the drawing.`);
      for (const rect of all)
        if (crosses(from, to, rect)) fail(`"${name}" runs through "${rect.name}".`);
    }
  };

  return { pen, shapes, check };
};

export type Pen = ReturnType<typeof createPen>["pen"];

/**
 * A sketch, `width` × `height` pixels. The default width is a phone's text
 * column: the drawing keeps its size on a desktop, and narrows with the column
 * below that. `alt` says what it shows, for a reader who can't see it.
 */
export const sketch = (
  { alt, width = 344, height }: { alt: string; width?: number; height: number },
  draw: (pen: Pen) => void,
) => {
  const { pen, shapes, check } = createPen(width, height);
  draw(pen);
  check();
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      className="mx-auto block h-auto max-w-full"
      style={{ fontFamily: '"Comic Neue", "Comic Sans MS", cursive', fontWeight: 700 }}
    >
      {shapes}
    </svg>
  );
};
