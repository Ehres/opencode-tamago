import { test } from "node:test";
import assert from "node:assert/strict";
import { sleepFrame } from "../sleep.ts";

const count = (head: number) => sleepFrame(head, 37).flat().reduce((n, cell) => n + Number(cell.top !== null) + Number(cell.bottom !== null), 0);

test("the Z start over the head, three rows as wide as asked", () => {
  const frame = sleepFrame(17, 37);
  assert.equal(frame.length, 3);
  assert.ok(frame.every((row) => row.length === 37));
  assert.equal(frame[2]?.findIndex((cell) => cell.bottom !== null), 17);
});

test("a head near the edge keeps both Z whole", () => {
  assert.equal(count(36), count(17));
});
