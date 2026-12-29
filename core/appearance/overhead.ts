import type { Cell, Frame, Pattern } from "./pixels.ts";

/** What floats over a head: the Z of its sleep, or the heart of a pet. */
export type Overhead = "sleep" | "heart";

/**
 * Six pixel rows each, `dx` columns from the head. Still on purpose: a sleeping
 * creature costs no redraw. Under four pixels a Z reads as an I.
 */
const DRAWN: Record<Overhead, { dx: number; pattern: Pattern }> = {
  sleep: {
    dx: 0,
    pattern: [
      "......####",
      "#####...#.",
      "...#...#..",
      "..#...####",
      ".#........",
      "#####.....",
    ],
  },
  heart: {
    dx: -2,
    pattern: [
      ".#.#.",
      "#####",
      "#####",
      ".###.",
      "..#..",
      ".....",
    ],
  },
};

/**
 * What a Sprite wears above it, `width` cells wide and three high, over the
 * column `head`. Above the canvas and not in it: on most Bodies the room around
 * the head is ears or forehead, and a drawing there would hide them.
 */
export function overheadFrame(kind: Overhead, head: number, width: number): Frame<Overhead> {
  const { dx, pattern } = DRAWN[kind];
  const x = Math.max(0, Math.min(head + dx, width - (pattern[0]?.length ?? 0)));
  const ink = (y: number, at: number) => (pattern[y]?.[at - x] === "#" ? kind : null);
  const frame: Cell<Overhead>[][] = [];
  for (let y = 0; y < pattern.length; y += 2) {
    frame.push(Array.from({ length: width }, (_, at) => ({ top: ink(y, at), bottom: ink(y + 1, at) })));
  }
  return frame;
}
