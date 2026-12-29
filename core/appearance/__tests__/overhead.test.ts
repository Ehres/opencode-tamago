import { test } from "node:test";
import assert from "node:assert/strict";
import { SPECIES } from "../../creature/catalog.ts";
import { STAGES } from "../../career/stage.ts";
import { overheadFrame, type Overhead } from "../overhead.ts";
import { SPRITE_WIDTH } from "../pixels.ts";
import { headOf } from "../sprites.ts";

const KINDS: readonly Overhead[] = ["sleep", "heart"];
const count = (kind: Overhead, head: number) =>
  overheadFrame(kind, head, 37)
    .flat()
    .reduce((n, cell) => n + Number(cell.top !== null) + Number(cell.bottom !== null), 0);

test("what floats is three rows, as wide as asked, whole even near an edge", () => {
  for (const kind of KINDS) {
    const frame = overheadFrame(kind, 17, 37);
    assert.equal(frame.length, 3);
    assert.ok(frame.every((row) => row.length === 37));
    for (const head of [0, 36]) assert.equal(count(kind, head), count(kind, 17), `${kind} at ${head}`);
  }
});

test("the Z start over the head, and the heart points at it, over every Body", () => {
  assert.equal(overheadFrame("sleep", 17, 37)[2]?.findIndex((cell) => cell.bottom !== null), 17);
  for (const one of SPECIES) {
    for (const { id: stage } of STAGES) {
      const { x } = headOf(one.id, stage);
      const tip = overheadFrame("heart", x, SPRITE_WIDTH)[2]?.findIndex((cell) => cell.top !== null);
      assert.equal(tip, x, `${one.id}/${stage}`);
    }
  }
});
