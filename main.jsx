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
const { bank, sync } = await (await fetch("/api/bank")).json();
let initial = JSON.parse(localStorage.state || "null");
if (sync) {
  const remote = await fetch(endpoint)
    .then((r) => r.json())
    .catch(() => null);
  if (remote && (!initial || remote.time > initial.time)) initial = remote;
}
const questions = bank.flatMap(([name, ...rows], s) =>
  rows.map(([topic, text, choices, answer, why], i) => ({
    name,
    topic,
    text,
    choices: choices.split("|"),
    answer,
    why,
    s,
    key: s + "-" + i,
  })),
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
  const q = quiz[0],
    correct = q && q.answer === pick;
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
    open(null);
    search("");
    play();
  }
  const shown = questions.filter((x) =>
    subject !== null
      ? x.s === subject
      : page === 1
        ? saved.includes(x.key)
        : x.key in results,
  );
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
      {!page && subject === null && !q ? (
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
              <p>Choose a subject and practice chapter-wise MCQs.</p>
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
              const Icon = icons[s],
                count = questions.filter(
                  (x) => x.s === s && results[x.key],
                ).length,
                pct = Math.round((count / rows.length) * 100);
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
                        {rows.length} chapters　·　{rows.length} MCQs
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
          <button className="back" onClick={() => (q ? play() : nav(0))}>
            <ArrowLeft size={17} />{" "}
            {q && subject !== null
              ? "Chapters"
              : q
                ? tabs[page]
                : "All subjects"}
          </button>
          {q ? (
            <article>
              <div className="row">
                <small>
                  {q.name} / {q.topic}
                </small>
                {mark(q)}
              </div>
              <h2>{q.text}</h2>
              {q.choices.map((x, i) => (
                <button
                  key={i}
                  disabled={done}
                  className={
                    "option " +
                    (done && i === q.answer
                      ? "green"
                      : pick === i
                        ? done
                          ? "red"
                          : "selected"
                        : "")
                  }
                  onClick={() => choose(i)}
                >
                  <b>{"ABCD"[i]}</b>
                  {x}
                  {done && i === q.answer && <CheckCircle2 />}
                  {done && i === pick && !correct && <XCircle />}
                </button>
              ))}
              {done ? (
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
                        "Incorrect · Answer " + "ABCD"[q.answer]
                      )}
                    </h3>
                    {!correct && (
                      <p>
                        You chose {q.choices[pick]}. The correct answer is{" "}
                        {q.choices[q.answer]}.
                      </p>
                    )}
                    {q.why}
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
                  disabled={pick === null}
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
          ) : (
            <>
              <h2>{subject !== null ? bank[subject][0] : tabs[page]}</h2>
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
              {!!shown.length && (
                <button className="primary" onClick={() => play(shown)}>
                  Practice all <ArrowRight />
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
                    {subject === null ? x.name + " · " : ""}
                    {x.topic}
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
