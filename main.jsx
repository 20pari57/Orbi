import { filterQuestions, readFilters, subjectHash } from "./yearFilters.mjs";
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
async function loadPractice() {
  const cache = await window.caches?.open("orbi-practice-v1").catch(() => null);
  const url =
    import.meta.env.MODE === "vercel" ? "/practice.json" : "/api/practice";
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw Error("Practice server unavailable");
    const copy = response.clone();
    const data = await response.json();
    if (data.papers.length === 2679) {
      await cache?.put(url, copy).catch(() => null);
      return data;
    }
    const previous = await cache?.match(url);
    return previous
      ? { ...(await previous.json()), cached: true, sync: data.sync }
      : data;
  } catch (error) {
    const previous = await cache?.match(url);
    if (previous)
      return { ...(await previous.json()), cached: true, sync: false };
    document.getElementById("root").innerHTML =
      '<main class="wrap inner">Practice questions are unavailable. Check your connection and reload.<button class="primary" onclick="location.reload()">Reload</button></main>';
    throw error;
  }
}
const { bank, papers, sync, cached } = await loadPractice();
let initial = JSON.parse(localStorage.state || "null");
if (sync) {
  const remote = await fetch(endpoint, { signal: AbortSignal.timeout(3000) })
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

function Sheet({ shown, mark, record, finish }) {
  if (!shown.length)
    return <p>No matching questions. Change the filters above.</p>;
  return shown.map((x, i) => {
    const following = shown[i + 1];
    return (
      <Question
        key={x.key}
        inline
        q={x}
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

function route() {
  const params = new URLSearchParams(location.hash.slice(1));
  const subject = params.has("subject") ? Number(params.get("subject")) : null;
  if (subject === null || !bank[subject]) return { subject: null, filters: {} };
  return {
    subject,
    filters: readFilters(
      params,
      questions.filter((q) => q.s === subject),
    ),
  };
}
const initialRoute = route();
function App() {
  const [data, set] = useState(initial || { saved: [], results: {} });
  const [page, go] = useState(0),
    [subject, open] = useState(initialRoute.subject),
    [query, search] = useState("");
  const [quiz, start] = useState([]);
  const { saved, results } = data;
  const [filters, filter] = useState(initialRoute.filters);
  function changeFilter(key, value) {
    if ((filters[key] || "") === value) return;
    const next = { ...filters, [key]: value };
    history.pushState(null, "", subjectHash(subject, next));
    filter(next);
  }
  function visit(subject) {
    history.pushState(
      null,
      "",
      subject === null
        ? location.pathname + location.search
        : subjectHash(subject, {}),
    );
    open(subject);
    filter({});
    play();
  }
  React.useEffect(() => {
    function restore() {
      const { subject, filters } = route();
      go(0);
      open(subject);
      filter(filters);
      start([]);
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function record(key, value) {
    save({ results: { ...results, [key]: value } });
  }
  const current = quiz[0],
    q = current;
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
    search("");
    visit(null);
  }
  const pool = React.useMemo(
    () =>
      questions.filter((x) =>
        subject !== null
          ? x.s === subject
          : page === 1
            ? saved.includes(x.key)
            : x.key in results,
      ),
    [subject, page, saved, results],
  );
  const year = filters.year;
  function selectYear(value) {
    changeFilter("year", value);
  }
  const shown = filterQuestions(pool, filters);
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
      {(cached || papers.length !== 2679) && (
        <aside className="wrap archive-warning">
          {cached
            ? "Using saved questions."
            : papers.length +
              " of 2,679 questions loaded. Some years are unavailable."}
          <button
            onClick={async (e) => {
              e.currentTarget.disabled = true;
              e.currentTarget.textContent = "Checking archive…";
              try {
                if (import.meta.env.MODE !== "vercel")
                  await fetch("/api/practice/retry", { method: "POST" });
              } finally {
                location.reload();
              }
            }}
          >
            Retry download
          </button>
        </aside>
      )}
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
                    visit(s);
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
          <button className="back" onClick={() => (current ? play() : nav(0))}>
            <ArrowLeft size={17} />
            {current
              ? subject !== null
                ? "Questions"
                : tabs[page]
              : "All subjects"}
          </button>
          {q ? (
            <Question
              key={q.key}
              q={q}
              mark={mark}
              record={record}
              next={() => play(quiz.slice(1))}
              nextLabel={quiz.length > 1 ? "Next question" : "Finish practice"}
            />
          ) : (
            <>
              <h2>{subject !== null ? bank[subject][0] : tabs[page]}</h2>
              {subject !== null && (
                <Years pool={pool} year={year} select={selectYear} />
              )}
              <p>
                {subject !== null
                  ? pool.length
                    ? "Choose a chapter or practice all chapters."
                    : "No questions available for this subject."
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

                      ...(pool.some((x) => x.paper === "IT" || !x.year)
                        ? { paper: "All papers" }
                        : {}),
                      type: "All types",
                    }).map(([k, title]) => (
                      <select
                        aria-label={title}
                        key={k}
                        value={filters[k] || ""}
                        onChange={(e) => changeFilter(k, e.target.value)}
                      >
                        <option value="">{title}</option>
                        {[
                          ...new Set(
                            pool.map((x) => String(x[k] ?? "Original")),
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
                  <div className="year-heading result-heading">
                    <strong role="status">
                      Showing {year || "All years"} · {shown.length}{" "}
                      {shown.length === 1 ? "question" : "questions"}
                    </strong>
                    {year && (
                      <button
                        aria-label="Clear year filter"
                        onClick={() => selectYear("")}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <p>
                    {ready.length} playable · {shown.length - ready.length}{" "}
                    review only · Community keys may contain errors.
                  </p>
                </>
              )}
              {subject !== null &&
                pool.length > 0 &&
                !year &&
                !shown.length && (
                  <p>No matching questions. Change the filters above.</p>
                )}
              {!Number(year) && !!ready.length && (
                <button className="primary" onClick={() => play(ready)}>
                  Practice all ({ready.length}) <ArrowRight />
                </button>
              )}
              {Number(year) > 0 ? (
                <Sheet
                  key={subject + "-" + year}
                  shown={shown}
                  mark={mark}
                  record={record}
                  finish={() =>
                    document.querySelector(".year-panel")?.scrollIntoView()
                  }
                />
              ) : (
                shown.map((x) => (
                  <div className="item" key={x.key}>
                    <button
                      onClick={() =>
                        play(
                          subject !== null && !x.review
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
                        {subject !== null && (
                          <span className="excerpt">
                            <Rich>{x.text.slice(0, 175)}</Rich>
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
