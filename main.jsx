import Years from "./Years";
import Rich from "./Rich";
import { grade } from "./grading.mjs";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutGrid,
  Bookmark,
  ChartNoAxesColumn,
  Search,
  ChevronRight,
  ArrowLeft,
  Star,
  CheckCircle2,
  Target,
  CodeXml,
  Layers,
  Workflow,
  Database,
  Cpu,
  Network,
  CircuitBoard,
  Monitor,
  Shapes,
  Braces,
  Sigma,
  Waypoints,
  Brain,
  Orbit,
  XCircle,
  ArrowRight,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import { space } from "./space";
const icons = [
  CodeXml,
  Layers,
  Workflow,
  Database,
  Cpu,
  Network,
  CircuitBoard,
  Monitor,
  Shapes,
  Braces,
  Sigma,
  Waypoints,
  Brain,
  Braces,
  Network,
];
const colors = [
  "#569aff",
  "#ac80ff",
  "#35dace",
  "#ffad5e",
  "#f47da9",
  "#68bbff",
];
const tabs = ["Practice", "Bookmarks", "Progress"];
const id = (localStorage.id ||= Array.from(
  crypto.getRandomValues(new Uint8Array(16)),
  (x) => x.toString(16).padStart(2, "0"),
).join(""));
const endpoint = "/api/state/" + id;
const { bank, papers, sync } = await (await fetch("/api/bank")).json();
let initial = JSON.parse(localStorage.state || "null");
if (sync) {
  const remote = await fetch(endpoint)
    .then((r) => r.json())
    .catch(() => null);
  if (remote && (!initial || remote.time > initial.time)) initial = remote;
}
const questions = papers.concat(
  bank.flatMap(([name, ...rows], s) =>
    rows.map(([topic, text, choices, answer, why], i) => ({
      name,
      topic,
      text,
      choices: choices.split("|"),
      answer: ["ABCD"[answer]],
      type: "mcq",
      label: "Original practice",
      why,
      s,
      key: s + "-" + i,
    })),
  ),
);
let writes = Promise.resolve();
function App() {
  const [data, set] = useState(initial || { saved: [], results: {} });
  const [page, go] = useState(0),
    [subject, open] = useState(null),
    [query, search] = useState("");
  const [quiz, start] = useState([]),
    [pick, choose] = useState(null),
    [done, submit] = useState(false);
  const { saved, results } = data;
  const [filters, filter] = useState({});
  const [detail, load] = useState(null);
  const current = quiz[0];
  React.useEffect(() => {
    if (!current?.year) return;
    const controller = new AbortController();
    fetch("/api/question/" + current.key, { signal: controller.signal })
      .then((r) => r.json())
      .then(load)
      .catch((e) => {
        if (!controller.signal.aborted) load({ key: current.key, error: true });
      });
    return () => controller.abort();
  }, [current]);
  const q = current?.year
      ? detail?.key === current.key
        ? detail
        : null
      : current,
    correct = q && grade(q, pick);
  const solved = questions.filter((x) => results[x.key] === true).length,
    total = Object.keys(results).length;
  function save(change) {
    const next = { ...data, ...change, time: Date.now() };
    set(next);
    localStorage.state = JSON.stringify(next);
    if (sync)
      writes = writes
        .then(() =>
          fetch(endpoint, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(next),
          }),
        )
        .catch(console.error);
  }
  function play(list = []) {
    start(list);
    submit(false);
    choose(null);
    window.scrollTo(0, 0);
  }
  function nav(i) {
    go(i);
    filter({});
    open(null);
    search("");
    play();
  }
  const pool = questions.filter((x) =>
    subject !== null
      ? x.s === subject
      : page === 1
        ? saved.includes(x.key)
        : x.key in results,
  );
  const year = filters.year;
  function selectYear(year) {
    filter({ year });
    window.scrollTo(0, 0);
  }
  const yearPool = pool.filter(
    (x) =>
      !year ||
      (year === "All" ? !!x.year : String(x.year ?? "Original") === year),
  );
  const shown = yearPool.filter((x) =>
    Object.entries(filters).every(
      ([k, v]) => k === "year" || !v || String(x[k] ?? "Original") === v,
    ),
  );
  const ready = shown.filter((x) => !x.review);
  function mark(x) {
    const active = saved.includes(x.key);
    return (
      <button
        className="mark"
        aria-label={active ? "Remove bookmark" : "Bookmark question"}
        onClick={() =>
          save({
            saved: active
              ? saved.filter((k) => k !== x.key)
              : [...saved, x.key],
          })
        }
      >
        <Bookmark fill={active ? "#b89aff" : "none"} />
      </button>
    );
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <button onClick={() => nav(0)}>
            <img src="/logo.svg" alt="Orbi" />
          </button>
          <nav>
            {[LayoutGrid, Bookmark, ChartNoAxesColumn].map((Icon, i) => (
              <button
                key={i}
                className={page === i ? "active" : ""}
                onClick={() => nav(i)}
              >
                <Icon size={18} />
                {tabs[i]}
              </button>
            ))}
          </nav>
          <button className="stars" onClick={() => nav(2)}>
            <Star size={18} fill="currentColor" />
            {solved} <span>Stars</span>
          </button>
        </div>
      </header>
      {!page && subject === null && !current ? (
        <main className="wrap">
          <section>
            <canvas width="1280" height="580" ref={space} />
            <div className="intro">
              <small>
                <Orbit size={17} /> GATE CS & IT
              </small>
              <h1>
                Practice <em>Universe</em>
              </h1>
              <p>
                {papers.length
                  ? papers.length.toLocaleString("en-US") +
                    " PYQs · " +
                    Math.min(...papers.map((x) => x.year)) +
                    "–" +
                    Math.max(...papers.map((x) => x.year)) +
                    " · Subject-wise practice"
                  : "Original practice · PYQ archive unavailable"}
              </p>
              <div className="stats">
                <CheckCircle2 />
                {solved} solved
                <i />
                <Target />
                {total ? Math.round((solved / total) * 100) : 0}% accuracy
              </div>
            </div>
          </section>
          <div className="toolbar">
            <h2>
              All subjects <b>{bank.length}</b>
            </h2>
            <label>
              <Search size={18} />
              <input
                type="search"
                placeholder="Search subjects..."
                aria-label="Search subjects"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          </div>
          <div className="grid">
            {bank.map(([name, ...rows], s) => {
              if (!questions.some((x) => x.s === s)) return null;
              const items = questions.filter((x) => x.s === s),
                Icon = icons[s],
                count = questions.filter(
                  (x) => x.s === s && results[x.key],
                ).length,
                pct = Math.round(
                  (count / Math.max(1, items.filter((x) => !x.review).length)) *
                    100,
                );
              if (
                !(
                  name +
                  " " +
                  [
                    "c",
                    "ds",
                    "algo",
                    "database",
                    "os",
                    "cn",
                    "dl",
                    "coa",
                    "toc",
                    "cd",
                    "math",
                    "dm",
                    "ga",
                    "se",
                    "web",
                  ][s]
                )
                  .toLowerCase()
                  .includes(query.trim().toLowerCase())
              )
                return null;
              return (
                <button
                  key={s}
                  className="card"
                  style={{ "--accent": colors[s % 6] }}
                  onClick={() => {
                    open(s);
                    window.scrollTo(0, 0);
                  }}
                >
                  <div className="row">
                    <div className="icon">
                      <Icon size={30} />
                    </div>
                    <div>
                      <h3>{name}</h3>
                      <span>
                        {new Set(items.map((x) => x.topic)).size} topics ·{" "}
                        {items.length - rows.length} PYQs
                        {rows.length > 0 ? " · " + rows.length + " drills" : ""}
                      </span>
                    </div>
                    <ChevronRight size={18} />
                  </div>
                  <div className="meter">
                    <div>
                      <div style={{ width: pct + "%" }} />
                    </div>
                    {pct}%
                  </div>
                </button>
              );
            })}
          </div>
        </main>
      ) : (
        <main className="wrap inner">
          <button
            className="back"
            onClick={() =>
              current ? play() : year ? selectYear(null) : nav(0)
            }
          >
            <ArrowLeft size={17} />
            {current
              ? year
                ? "Questions"
                : tabs[page]
              : year
                ? "Choose year"
                : "All subjects"}
          </button>
          {current && !q ? (
            <p>Loading question…</p>
          ) : q?.error ? (
            <button onClick={() => play()}>
              Unable to load question · Return
            </button>
          ) : q ? (
            <article>
              <div className="row">
                <small>
                  {q.name} / {q.topic}
                </small>
                {mark(q)}
              </div>
              <p>
                {q.label} ·{" "}
                {q.review
                  ? "Review only"
                  : q.type === "msq"
                    ? "Select all that apply"
                    : q.type === "nat"
                      ? "Numerical answer"
                      : "Select one"}
              </p>
              {q.source && (
                <p className="source">
                  Community archive ·{" "}
                  <a href={q.source} target="_blank" rel="noreferrer">
                    View source / solution ↗
                  </a>
                </p>
              )}
              <h2>
                <Rich>{q.text}</Rich>
              </h2>
              {q.images?.length > 0 && (
                <details key={q.key}>
                  <summary>
                    Figures &amp; attachments ({q.images.length}) · may include
                    solutions
                  </summary>
                  {q.images.map((src, i) => (
                    <img
                      key={i}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      src={src}
                      alt="Figure unavailable · check source"
                    />
                  ))}
                </details>
              )}
              {q.type === "nat" && !q.review && (
                <input
                  className="option"
                  type="number"
                  step="any"
                  aria-label="Numerical answer"
                  placeholder="Enter your answer"
                  disabled={done}
                  value={pick ?? ""}
                  onChange={(e) => choose(e.target.value)}
                />
              )}
              {q.choices.map((x, i) => (
                <button
                  key={i}
                  disabled={done || q.review}
                  className={
                    "option " +
                    (done && q.answer.includes("ABCD"[i])
                      ? "green"
                      : pick?.includes("ABCD"[i])
                        ? done
                          ? "red"
                          : "selected"
                        : "")
                  }
                  onClick={() => {
                    const letter = "ABCD"[i];
                    choose(
                      q.type !== "msq"
                        ? [letter]
                        : pick?.includes(letter)
                          ? pick.filter((x) => x !== letter)
                          : [...(pick || []), letter],
                    );
                  }}
                >
                  <b>{"ABCD"[i]}</b>
                  <Rich>{x}</Rich>
                  {done && q.answer.includes("ABCD"[i]) && <CheckCircle2 />}
                  {done &&
                    pick?.includes("ABCD"[i]) &&
                    !q.answer.includes("ABCD"[i]) && <XCircle />}
                </button>
              ))}
              {q.review ? (
                <p>
                  Incomplete transcription or key. Use the source for review.
                  This entry is excluded from scores.
                </p>
              ) : done ? (
                <>
                  <div
                    role="status"
                    className={correct ? "feedback good" : "feedback bad"}
                  >
                    <h3>
                      {correct ? (
                        <>
                          <Star fill="gold" /> Correct!
                        </>
                      ) : (
                        "Incorrect · Answer " + q.answer.join(", ")
                      )}
                    </h3>
                    {!correct && <p>You chose {String(pick)}.</p>}
                    <Rich>
                      {q.why ||
                        "No worked solution in this archive. Check the linked source."}
                    </Rich>
                  </div>
                  <button
                    className="primary"
                    onClick={() => play(quiz.slice(1))}
                  >
                    {quiz.length > 1 ? "Next question" : "Finish practice"}
                    <ArrowRight />
                  </button>
                </>
              ) : (
                <button
                  disabled={!pick?.length}
                  className="primary"
                  onClick={() => {
                    submit(true);
                    save({ results: { ...results, [q.key]: correct } });
                  }}
                >
                  Submit answer
                  <ArrowRight />
                </button>
              )}
            </article>
          ) : subject !== null && !year ? (
            <Years name={bank[subject][0]} pool={pool} select={selectYear} />
          ) : (
            <>
              <h2>
                {subject !== null
                  ? bank[subject][0] +
                    " · " +
                    (year === "All" ? "All years" : year)
                  : tabs[page]}
              </h2>
              <p>
                {subject !== null
                  ? "Choose a chapter or practice all chapters."
                  : page === 1
                    ? "Questions you save during practice appear here."
                    : solved +
                      " correct out of " +
                      total +
                      " attempted · Latest answers"}
              </p>
              {subject !== null && (
                <>
                  <div className="filters">
                    {Object.entries({
                      topic: "All chapters",

                      ...(yearPool.some((x) => x.paper === "IT")
                        ? { paper: "CS + IT" }
                        : {}),
                      type: "All types",
                    }).map(([k, title]) => (
                      <select
                        aria-label={title}
                        key={k}
                        value={filters[k] || ""}
                        onChange={(e) =>
                          filter({ ...filters, [k]: e.target.value })
                        }
                      >
                        <option value="">{title}</option>
                        {[
                          ...new Set(
                            yearPool.map((x) => String(x[k] ?? "Original")),
                          ),
                        ]
                          .sort()
                          .map((v) => (
                            <option key={v} value={v}>
                              {k === "type" ? v.toUpperCase() : v}
                            </option>
                          ))}
                      </select>
                    ))}
                  </div>
                  <p>
                    {ready.length} playable · {shown.length - ready.length}{" "}
                    review only · Community keys may contain errors.
                  </p>
                </>
              )}
              {!!ready.length && (
                <button className="primary" onClick={() => play(ready)}>
                  Practice all ({ready.length}) <ArrowRight />
                </button>
              )}
              {shown.map((x) => (
                <div className="item" key={x.key}>
                  <button onClick={() => play([x])}>
                    {results[x.key] ? (
                      <CheckCircle2 color="aquamarine" />
                    ) : results[x.key] === false ? (
                      <XCircle color="salmon" />
                    ) : (
                      <Orbit />
                    )}
                    <span>
                      {subject === null ? x.name + " · " : ""}
                      {x.topic} · {x.label} · {x.type.toUpperCase()}
                      {x.review ? " · Review only" : ""}
                      {year && (
                        <span className="excerpt">
                          <Rich>{x.preview || x.text}</Rich>
                        </span>
                      )}
                    </span>
                    <ChevronRight />
                  </button>
                  {mark(x)}
                </div>
              ))}
            </>
          )}
        </main>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
