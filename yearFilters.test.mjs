import test from "node:test";
import assert from "node:assert/strict";
import {
  groupYears,
  filterQuestions,
  readFilters,
  subjectHash,
} from "./yearFilters.mjs";

const pool = [
  { year: 2023, type: "mcq", paper: "IT", topic: "Sets" },
  { year: 2024, type: "nat", paper: "CS", topic: "A & B" },
  { year: 2024, type: "mcq", paper: "CS", topic: "Sets" },
  { year: 2024, type: "nat", paper: "IT", topic: "Sets" },
  { year: null, type: "mcq" },
  { type: "msq" },
];
test("year groups use subject totals, newest first", () => {
  assert.deepEqual(groupYears(pool), [
    { year: "2024", total: 3, types: { nat: 2, mcq: 1 } },
    { year: "2023", total: 1, types: { mcq: 1 } },
  ]);
});
test("empty, undated and single-year subjects", () => {
  assert.deepEqual(groupYears([]), []);
  assert.deepEqual(groupYears(pool.slice(-2)), []);
  assert.equal(groupYears(pool.slice(0, 1)).length, 1);
  assert.deepEqual(filterQuestions(pool, {}), pool);
  assert.deepEqual(filterQuestions(pool, { year: "2024" }), pool.slice(1, 4));
});
test("year intersects type, topic and paper", () => {
  const filters = { type: "nat", year: "2024" };
  assert.deepEqual(filterQuestions(pool, filters), [pool[1], pool[3]]);
  assert.deepEqual(
    filterQuestions(pool, { ...filters, topic: "Sets", paper: "IT" }),
    [pool[3]],
  );
  assert.deepEqual(filterQuestions(pool, { ...filters, year: "2023" }), []);
  assert.equal(groupYears(pool)[0].total, 3);
});
test("shareable hash round trips, clearing only year preserves other filters", () => {
  const filters = { year: "2024", topic: "A & B", type: "nat", paper: "CS" };
  const params = new URLSearchParams(subjectHash(0, filters).slice(1));
  assert.equal(params.get("subject"), "0");
  assert.deepEqual(readFilters(params, pool), filters);
  assert.equal(
    subjectHash(0, { year: "", type: "nat" }),
    "#subject=0&type=nat",
  );
});
test("unknown years fall back to all years without losing valid filters", () => {
  for (const year of ["All", "invalid", "1999", ""]) {
    const filters = readFilters(
      new URLSearchParams({ year, type: "mcq" }),
      pool,
    );
    assert.deepEqual(filters, { type: "mcq" });
    assert.deepEqual(filterQuestions(pool, filters), [
      pool[0],
      pool[2],
      pool[4],
    ]);
  }
});
