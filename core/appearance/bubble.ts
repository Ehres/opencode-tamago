import type { AnyCue } from "../speech/cue.ts";
import type { Cell, Frame } from "./pixels.ts";

/** The shape of a Bubble says what the Tamago means by it: talking to you, musing, startled, celebrating. */
export type BubbleStyle = "biscuit" | "thought" | "shout" | "party";
export type BubbleInk = "text" | "fill" | "edge" | "shadow" | "spark";

/** Tune here, never in code paths. */
export const STYLE_OF: Record<AnyCue, BubbleStyle> = {
  permission: "biscuit",
  granted: "biscuit",
  denied: "biscuit",
  choice: "biscuit",
  woke: "thought",
  long_work: "thought",
  big_diff: "thought",
  compacted: "thought",
  branch: "thought",
  stir: "thought",
  streak: "shout",
  retried: "shout",
  hatched: "party",
  evolved: "party",
  todos_done: "party",
  worktree: "party",
};

/** The colours of each style, a drawing's own like a Palette: they do not follow the theme. */
export const BUBBLE_COLORS: Record<BubbleStyle, Partial<Record<BubbleInk, string>> & { text: string; fill: string }> = {
  biscuit: { text: "#392942", fill: "#fff1d2", edge: "#75445a", shadow: "#100e1a" },
  thought: { text: "#392942", fill: "#c7e9f9" },
  shout: { text: "#392942", fill: "#ffbea1" },
  party: { text: "#392942", fill: "#ffe58c", edge: "#e79b46", spark: "#fffada" },
};

export const LINE_WIDTH = 24;
export const MAX_LINES = 3;
const ELLIPSIS = "...";

/** Columns a style may draw left and right of its text: teeth, sparks, shadow. */
const LEFT = 4;
const RIGHT = 5;
/** Columns the tail's root spans around the head, before it is mirrored; the body must cover them. */
const ROOT = { from: -1, to: 4 };
const MIN_WIDTH = ROOT.to - ROOT.from + 1;

/** `text` on at most MAX_LINES lines of LINE_WIDTH, broken between words; what does not fit ends in an ellipsis. */
export function wrap(text: string): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const joined = line === "" ? word : `${line} ${word}`;
    if (joined.length <= LINE_WIDTH) {
      line = joined;
      continue;
    }
    if (line !== "") lines.push(line);
    line = word;
    while (line.length > LINE_WIDTH) {
      lines.push(line.slice(0, LINE_WIDTH));
      line = line.slice(LINE_WIDTH);
    }
  }
  lines.push(line);
  if (lines.length <= MAX_LINES) return lines;

  const last = lines[MAX_LINES - 1] ?? "";
  return [...lines.slice(0, MAX_LINES - 1), last.slice(0, LINE_WIDTH - ELLIPSIS.length).trimEnd() + ELLIPSIS];
}

/** What a style draws with: the text block starts at column `x`, `w` wide, and `end` is the first pixel row under it. */
type Pen = {
  x: number;
  w: number;
  end: number;
  /** `count` pixels from column `x`. */
  line: (y: number, x: number, count: number, ink: BubbleInk | null) => void;
  /** The text block's width, `pad` pixels wider on each side. */
  band: (y: number, pad: number, ink: BubbleInk) => void;
  /** `count` pixels from `from` columns past the head, away from it toward the bubble's centre. */
  tail: (y: number, from: number, count: number, ink: BubbleInk) => void;
  /** Whether a column is clear of the tail. */
  clear: (x: number) => boolean;
};

/** Two rows above the text, two below, then two for the tail: `end + 4` pixel rows in all. */
const DRAW: Record<BubbleStyle, (pen: Pen) => void> = {
  biscuit({ x, w, end, line, band, tail }) {
    const inset = (y: number) => (y === 0 || y === end + 1 ? 2 : y === 1 || y === end ? 1 : 0);
    for (let y = 0; y <= end + 1; y++) line(y + 1, x - 2 + inset(y), w + 6 - 2 * inset(y), "shadow");
    for (let y = 0; y <= end + 1; y++) {
      band(y, 3 - inset(y), "edge");
      if (y > 0 && y <= end) band(y, 2 - inset(y), "fill");
    }

    tail(end + 1, -1, 5, "edge");
    tail(end + 1, 0, 3, "fill");
    tail(end + 2, -1, 4, "edge");
    tail(end + 2, 0, 2, "fill");
    tail(end + 3, -1, 2, "edge");
  },

  thought({ end, band, tail }) {
    band(0, 0, "fill");
    band(1, 2, "fill");
    for (let y = 2; y < end; y++) band(y, 3, "fill");
    band(end, 1, "fill");

    tail(end + 1, 3, 2, "fill");
    tail(end + 2, 2, 2, "fill");
    tail(end + 3, 0, 1, "fill");
  },

  shout({ x, w, end, line, band, tail }) {
    band(0, 3, "fill");
    band(1, 2, "fill");
    for (let y = 2; y < end; y++) band(y, y % 2 === 0 ? 4 : 3, "fill");
    band(end, 2, "fill");
    band(end + 1, 3, "fill");
    for (let at = x; at < x + w; at += 5) {
      line(0, at, 2, null);
      line(end + 1, at - 1, 2, null);
    }

    tail(end + 1, -1, 4, "fill");
    tail(end + 2, -1, 4, "fill");
    tail(end + 3, 0, 1, "fill");
  },

  party({ x, w, end, line, band, tail, clear }) {
    band(0, 0, "fill");
    for (let y = 1; y < end; y++) band(y, 2, "fill");
    band(end, 1, "fill");
    band(end + 1, 0, "edge");

    tail(end + 1, -1, 4, "fill");
    tail(end + 2, 0, 2, "fill");

    const sparks = [
      { at: x - 3, y: 3 },
      { at: x + w + 3, y: 1 },
      ...[x + 2, x + w].filter(clear).map((at) => ({ at, y: end + 2 })),
    ];
    for (const { at, y } of sparks) {
      line(y - 1, at, 1, "fill");
      line(y, at - 1, 3, "spark");
      line(y + 1, at, 1, "fill");
    }
  },
};

/**
 * The Bubble of a Cue as a Frame `width` cells wide, its text centred, its tail
 * on the column `head`. The body is centred too, and slides only as far as its
 * tail needs to hang from it. Who wrote the text is none of its business.
 */
export function bubbleFrame(cue: AnyCue, text: string, head: number, width: number): Frame<BubbleInk> {
  const lines = wrap(text);
  const w = Math.max(MIN_WIDTH, ...lines.map((one) => one.length));
  const end = 2 + 2 * lines.length;

  /** The tail leans toward the centre, so a head near an edge still has a body above its root. */
  const lean = head > width / 2 ? -1 : 1;
  const [first, last] = lean === 1 ? [head + ROOT.from, head + ROOT.to] : [head - ROOT.to, head - ROOT.from];
  const slid = Math.min(Math.max(Math.floor((width - w) / 2), last - w + 1), first);
  const x = Math.max(LEFT, Math.min(slid, width - RIGHT - w));

  const grid = Array.from({ length: end + 4 }, () => Array<BubbleInk | null>(width).fill(null));
  const line: Pen["line"] = (y, from, count, ink) => {
    const row = grid[y];
    if (row === undefined) return;
    for (let at = Math.max(0, from); at < Math.min(width, from + count); at++) row[at] = ink;
  };
  DRAW[STYLE_OF[cue]]({
    x,
    w,
    end,
    line,
    band: (y, pad, ink) => line(y, x - pad, w + 2 * pad, ink),
    tail: (y, from, count, ink) => line(y, lean === 1 ? head + from : head - from - count + 1, count, ink),
    clear: (at) => at < first - 1 || at > last + 1,
  });

  const frame: Cell<BubbleInk>[][] = [];
  for (let y = 0; y < grid.length; y += 2) {
    const written = lines[y / 2 - 1] ?? "";
    const start = x + Math.floor((w - written.length) / 2);
    frame.push(
      Array.from({ length: width }, (_, at) => {
        const cell: Cell<BubbleInk> = { top: grid[y]?.[at] ?? null, bottom: grid[y + 1]?.[at] ?? null };
        const char = written[at - start];
        return char === undefined ? cell : { ...cell, letter: { char, ink: "text" } };
      }),
    );
  }
  return frame;
}
