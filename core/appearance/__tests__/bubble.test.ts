import { test } from "node:test";
import assert from "node:assert/strict";
import { SPECIES } from "../../creature/catalog.ts";
import { STAGES } from "../../career/stage.ts";
import { MAX_TEXT } from "../../speech/bubble.ts";
import type { AnyCue } from "../../speech/cue.ts";
import { BUBBLE_COLORS, LINE_WIDTH, MAX_LINES, STYLE_OF, bubbleFrame, wrap, type BubbleInk } from "../bubble.ts";
import type { Frame } from "../pixels.ts";
import { headOf } from "../sprites.ts";

/** The real sidebar, and the Sprite's margin in it. */
const WIDTH = 37;
const MARGIN = 2;
/** One Cue per style. */
const CUES: readonly AnyCue[] = ["permission", "woke", "streak", "evolved"];
const HEADS = [...new Set(SPECIES.flatMap((one) => STAGES.map(({ id }) => MARGIN + headOf(one.id, id).x)))];

/** The letters of each row, a space where there is none. */
function written(frame: Frame<BubbleInk>): string[] {
  return frame.map((row) => row.map((cell) => cell.letter?.char ?? " ").join("").trim()).filter((row) => row !== "");
}

/** The columns the tail ends on: the last pixel row, or the one above for `evolved`, whose last row holds only sparks. */
function tip(frame: Frame<BubbleInk>, cue: AnyCue): number[] {
  const half = cue === "evolved" ? "top" : "bottom";
  return (frame.at(-1) ?? []).flatMap((cell, x) => (cell[half] === null || cell[half] === "spark" ? [] : [x]));
}

test("wrap breaks between words and keeps every one of them", () => {
  assert.deepEqual(wrap("May I?"), ["May I?"]);
  assert.deepEqual(wrap("A fly on the shore! May I go? I promise, I'll be back."), ["A fly on the shore! May", "I go? I promise, I'll be", "back."]);
});

test("wrap cuts a word longer than a line, and ends what does not fit in an ellipsis", () => {
  assert.deepEqual(wrap("x".repeat(LINE_WIDTH + 2)), ["x".repeat(LINE_WIDTH), "xx"]);
  const long = wrap("word ".repeat(40));
  assert.equal(long.length, MAX_LINES);
  assert.ok(long.every((line) => line.length <= LINE_WIDTH));
  assert.ok(long.at(-1)?.endsWith("..."));
});

test("a phrase of the corpus is one line, four rows", () => {
  assert.ok(MAX_TEXT <= LINE_WIDTH);
  assert.equal(bubbleFrame("permission", "x".repeat(MAX_TEXT), 17, WIDTH).length, 4);
});

test("each line of text adds one row", () => {
  for (const [index, text] of ["one", "x ".repeat(20), "x ".repeat(32)].entries()) {
    for (const cue of CUES) assert.equal(bubbleFrame(cue, text, 17, WIDTH).length, 4 + index, cue);
  }
});

test("under every head and at every length, the text is whole and the tail lands on the head", () => {
  for (const cue of CUES) {
    for (const head of HEADS) {
      for (let length = 1; length <= MAX_TEXT; length++) {
        const text = "x".repeat(length);
        const frame = bubbleFrame(cue, text, head, WIDTH);
        const where = `${cue}, head ${head}, length ${length}`;
        assert.ok(frame.every((row) => row.length === WIDTH), where);
        assert.deepEqual(written(frame), [text], where);
        assert.ok(tip(frame, cue).includes(head), `${where}: the tail ends at ${tip(frame, cue).join()}`);
      }
    }
  }
});

test("the body covers the root of its tail, so the two never come apart", () => {
  for (const cue of CUES) {
    for (const head of HEADS) {
      const frame = bubbleFrame(cue, "Hi", head, WIDTH);
      const pixels = frame.flatMap((row) => [row.map((cell) => cell.top), row.map((cell) => cell.bottom)]);
      const body = pixels[4] ?? [];
      const root = (pixels[5] ?? []).flatMap((ink, x) => (ink === "fill" ? [x] : []));
      assert.ok(root.some((x) => body[x] === "fill"), `${cue}, head ${head}`);
    }
  }
});

test("a letter always sits on the fill, and every ink a style draws has a colour", () => {
  for (const [cue, style] of Object.entries(STYLE_OF)) {
    for (const row of bubbleFrame(cue as AnyCue, "one two three four five six seven", 28, WIDTH)) {
      for (const cell of row) {
        if (cell.letter !== undefined) assert.deepEqual([cell.top, cell.bottom], ["fill", "fill"], cue);
        for (const ink of [cell.top, cell.bottom]) if (ink !== null) assert.ok(BUBBLE_COLORS[style][ink], `${style} has no ${ink}`);
      }
    }
  }
});
