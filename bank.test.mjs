import { test } from "node:test";
import assert from "node:assert/strict";
import { bank } from "./bank.mjs";
for (const [subject, ...rows] of bank) {
  test(subject, () => {
    assert.ok(rows.length);
    assert.equal(new Set(rows.map((row) => row[0])).size, rows.length);
    for (const [chapter, prompt, choices, answer, solution] of rows) {
      assert.ok(chapter && prompt && solution);
      assert.equal(choices.split("|").length, 4);
      assert.equal(new Set(choices.split("|")).size, 4);
      assert.ok(Number.isInteger(answer) && answer >= 0 && answer < 4);
    }
  });
}
