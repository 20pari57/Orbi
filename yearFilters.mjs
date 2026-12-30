// @ts-check
/** @typedef {{year?:number|null, type:string, topic?:string, paper?:string}} SubjectQuestion */
/** @typedef {Partial<Record<'year'|'type'|'topic'|'paper',string>>} Filters */
/** @typedef {{year:string,total:number,types:Record<string, number>}} YearGroup */

/** @param {SubjectQuestion[]} pool @returns {YearGroup[]} */
export function groupYears(pool) {
  /** @type {Map<string, YearGroup>} */
  const groups = new Map();
  for (const question of pool) {
    if (question.year == null) continue;
    const year = String(question.year);
    /** @type {YearGroup} */
    const group = groups.get(year) ?? { year, total: 0, types: {} };
    group.total++;
    group.types[question.type] = (group.types[question.type] ?? 0) + 1;
    groups.set(year, group);
  }
  return [...groups.values()].sort((a, b) => Number(b.year) - Number(a.year));
}

/** @type {Array<keyof Filters>} */
const keys = ["year", "topic", "paper", "type"];

/** @template {SubjectQuestion} Q
 * @param {Q[]} pool @param {Filters} filters @returns {Q[]} */
export function filterQuestions(pool, filters) {
  return pool.filter((q) =>
    keys.every((k) => !filters[k] || String(q[k] ?? "Original") === filters[k]),
  );
}

/** @param {URLSearchParams} params @param {SubjectQuestion[]} pool @returns {Filters} */
export function readFilters(params, pool) {
  /** @type {Filters} */
  const filters = {};
  for (const k of keys) {
    const value = params.get(k);
    if (
      value &&
      pool.some((q) =>
        k === "year"
          ? q.year != null && String(q.year) === value
          : String(q[k] ?? "Original") === value,
      )
    )
      filters[k] = value;
  }
  // Older bookmarks used the year field to open undated drills.
  if (params.get("year") === "Original" && pool.some((q) => q.year == null))
    filters.paper = "Original";
  return filters;
}

/** @param {number} subject @param {Filters} filters */
export function subjectHash(subject, filters) {
  const params = new URLSearchParams({ subject: String(subject) });
  for (const k of keys) {
    const value = filters[k];
    if (value) params.set(k, value);
  }
  return "#" + params;
}
