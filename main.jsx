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

function Question({ q, mark, record, next, nextLabel, inline = false }) {
  const storageKey = "attempt:" + q.key;
  const [pick, choose] = useState(() =>
    inline ? JSON.parse(sessionStorage.getItem(storageKey)) : null,
  );
  const [done, submit] = useState(() => inline && !!pick?.length);
  const correct = grade(q, pick);
  React.useEffect(() => {
    if (!inline) return;
    if (done) sessionStorage.setItem(storageKey, JSON.stringify(pick));
    else sessionStorage.removeItem(storageKey);
  }, [inline, done, pick, storageKey]);
  return (
    <article id={q.key}>
      <div className="row">
        <small>
          {q.name} / {q.topic}
        </small>
        {mark(q)}
      </div>
      <p>
        {q.label} · {q.type.toUpperCase()} ·{" "}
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
          Incomplete transcription or key. Use the source for review. This entry
          is excluded from scores.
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
            className="back retry"
            onClick={() => {
              submit(false);
              choose(null);
            }}
          >
            Try again
          </button>
          <button className="primary" onClick={next}>
            {nextLabel}
            <ArrowRight />
          </button>
        </>
      ) : (
        <button
          disabled={!pick?.length}
          className="primary"
          onClick={() => {
            submit(true);
            if (!inline) sessionStorage.removeItem(storageKey);
            record(q.key, correct);
          }}
        >
          Submit answer
          <ArrowRight />
        </button>
      )}
    </article>
  );
}

function Sheet({ subject, year, shown, mark, record, finish }) {
  const [rows, setRows] = useState(null);
  const [attempt, retry] = useState(0);
  React.useEffect(() => {
    const controller = new AbortController();
    fetch("/api/paper/" + subject + "/" + year, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw Error();
        return res.json();
      })
      .then((items) => setRows(new Map(items.map((x) => [x.key, x]))))
      .catch(() => {
        if (!controller.signal.aborted) setRows(false);
      });
    return () => controller.abort();
  }, [subject, year, attempt]);
  if (!shown.length) return <p>No questions match these filters.</p>;
  if (rows === null) return <p>Loading questions…</p>;
  if (!rows || shown.some((x) => !rows.has(x.key)))
    return (
      <button
        onClick={() => {
          setRows(null);
          retry(attempt + 1);
        }}
      >
        Questions unavailable · Retry
      </button>
    );
  return shown.map((x, i) => {
    const following = shown[i + 1];
    return (
      <Question
        key={x.key}
        inline
        q={rows.get(x.key)}
        mark={mark}
        record={record}
        nextLabel={following ? "Next question" : "Back to years"}
        next={() =>
          following
            ? document.getElementById(following.key)?.scrollIntoView()
            : finish()
        }
      />
    );
  });
}

const last = JSON.parse(sessionStorage.getItem("orbi-view") || "null");
const resume =
  last &&
  questions.some(
    (x) => x.s === last.subject && String(x.year) === last.filters.year,
  );
function App() {
  const [data, set] = useState(initial || { saved: [], results: {} });
  const [page, go] = useState(0),
    [subject, open] = useState(resume ? last.subject : null),
    [query, search] = useState("");
  const [quiz, start] = useState([]);
  const { saved, results } = data;
  const [filters, filter] = useState(resume ? last.filters : {});
  React.useEffect(() => {
    if (Number(filters.year))
      sessionStorage.setItem("orbi-view", JSON.stringify({ subject, filters }));
    else sessionStorage.removeItem("orbi-view");
  }, [subject, filters]);
  function record(key, value) {
    save({ results: { ...results, [key]: value } });
  }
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
    : current;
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
            <Question
              key={q.key}
              q={q}
              mark={mark}
              record={record}
              next={() => play(quiz.slice(1))}
              nextLabel={quiz.length > 1 ? "Next question" : "Finish practice"}
            />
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
                  ? Number(year)
                    ? "Answer below or choose a chapter to narrow the list."
                    : "Choose a chapter or practice all chapters."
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
              {!Number(year) && !!ready.length && (
                <button className="primary" onClick={() => play(ready)}>
                  Practice all ({ready.length}) <ArrowRight />
                </button>
              )}
              {Number(year) > 0 ? (
                <Sheet
                  key={subject + "-" + year}
                  subject={subject}
                  year={year}
                  shown={shown}
                  mark={mark}
                  record={record}
                  finish={() => selectYear(null)}
                />
              ) : (
                shown.map((x) => (
                  <div className="item" key={x.key}>
                    <button
                      onClick={() =>
                        play(
                          year && !x.review
                            ? ready.slice(ready.indexOf(x))
                            : [x],
                        )
                      }
                    >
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
                ))
              )}
            </>
          )}
        </main>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
