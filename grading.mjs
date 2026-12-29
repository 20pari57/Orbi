export function ranges(key) {
  const intervals = key.split(";").map((pair) =>
    pair
      .trim()
      .split(/\s*(?:to|:)\s*/)
      .map((v) => (/^-?(?:\d+\.?\d*|\.\d+)$/.test(v) ? Number(v) : NaN)),
  );
  return intervals.every(
    (a) =>
      a.length <= 2 &&
      a.every(Number.isFinite) &&
      (a.length === 1 || a[0] <= a[1]),
  )
    ? intervals
    : null;
}
export function grade(q, value) {
  if (q.review || !value?.length) return false;
  if (q.type === "nat")
    return (
      value.trim() !== "" &&
      ranges(q.answer[0]).some(
        ([lo, hi = lo]) => Number(value) >= lo && Number(value) <= hi,
      )
    );
  return (
    q.answer.length === value.length && q.answer.every((v) => value.includes(v))
  );
}
