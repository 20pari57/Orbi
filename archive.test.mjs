import { test } from "node:test";
import assert from "node:assert/strict";
import { archive, subjects } from "./archive.mjs";
import { grade, ranges } from "./grading.mjs";
test("multi-select is exact and order independent", () => {
  const q = { type: "msq", answer: ["A", "C"] };
  assert.ok(grade(q, ["C", "A"]));
  assert.ok(!grade(q, ["A"]));
  assert.ok(!grade(q, ["A", "B", "C"]));
});
test("numeric grading includes endpoints but never blanks", () => {
  const q = { type: "nat", answer: ["-1 to 0; 2:3"] };
  for (const v of ["-1", "-.3", "0", "2", "3"]) assert.ok(grade(q, v));
  for (const v of ["", " ", "1", "4"]) assert.ok(!grade(q, v));
});
test("archive coverage, references and grading", async () => {
  const all = await archive();
  assert.equal(all.length, 2679);
  assert.equal(new Set(all.map((q) => q.key)).size, all.length);
  assert.equal(new Set(all.map((q) => q.s)).size, subjects.length);
  const playable = all.filter((x) => !x.review);
  assert.equal(playable.length, 2580);
  for (let year = 2000; year <= 2026; year++)
    assert.ok(playable.some((q) => q.year === year && q.paper === "CS"));
  for (const q of all) {
    assert.match(q.source, /^https:\/\//);
    assert.ok(q.name && q.topic);
    if (q.review) {
      assert.equal(grade(q, q.answer), false);
      continue;
    }
    const v = q.type === "nat" ? String(ranges(q.answer[0])[0][0]) : q.answer;
    assert.ok(grade(q, v), q.key);
  }
});
