import type { Cell, Frame } from "./pixels.ts";

/** Two Z rising from the head. Still on purpose: a sleeping creature costs no redraw. Under four pixels a Z reads as an I. */
const ZZZ = [
  "......####",
  "#####...#.",
  "...#...#..",
  "..#...####",
  ".#........",
  "#####.....",
];

/**
 * What a sleeping Sprite wears above it, `width` cells wide, starting over the
 * column `head`. Above the canvas and not in it: on most Bodies the room
 * around the head is ears or forehead, where a muted Z would not read.
 */
export function sleepFrame(head: number, width: number): Frame<"sleep"> {
  const x = Math.max(0, Math.min(head, width - (ZZZ[0]?.length ?? 0)));
  const ink = (y: number, at: number) => (ZZZ[y]?.[at - x] === "#" ? "sleep" : null);
  const frame: Cell<"sleep">[][] = [];
  for (let y = 0; y < ZZZ.length; y += 2) {
    frame.push(Array.from({ length: width }, (_, at) => ({ top: ink(y, at), bottom: ink(y + 1, at) })));
  }
  return frame;
}
