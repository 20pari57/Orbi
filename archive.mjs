import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { bank } from "./bank.mjs";
import { ranges } from "./grading.mjs";
const root = "https://raw.githubusercontent.com/";
const cs =
  root + "biswarup14/studyGate/50b3d3364f64a6395bcf2860efffce225c0e8d5d/public";
const it =
  root +
  "mandalejayesh10-stack/gate-cse-pyq-archive/3f0f51038abd72319665c1b043c9965c2ee7943c/questions.json";
async function download(url) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (response?.ok) return Buffer.from(await response.arrayBuffer());
  const { stdout } = await promisify(execFile)(
    "curl",
    ["-fsSL", "--max-time", "30", url],
    { encoding: "buffer", maxBuffer: 20000000 },
  );
  return stdout;
}
async function load(url, hash, blob) {
  const path = ".data/" + hash + ".json";
  const valid = (b) =>
    b && createHash("sha256").update(b).digest("hex") === hash;
  let bytes = await readFile(path).catch(() => null);
  if (!valid(bytes)) {
    console.log("Downloading PYQ archive", url);
    bytes = await download(url).catch(() => null);
    if (!valid(bytes)) {
      const repo = url.slice(root.length).split("/").slice(0, 2).join("/");
      console.log("Retrying through GitHub API", repo);
      const { stdout } = await promisify(execFile)(
        "curl",
        [
          "-fsSL",
          "--max-time",
          "45",
          "-H",
          "Accept: application/vnd.github.raw+json",
          "https://api.github.com/repos/" + repo + "/git/blobs/" + blob,
        ],
        { encoding: "buffer", maxBuffer: 20000000 },
      );
      bytes = stdout;
    }
    if (!valid(bytes)) throw Error("Archive checksum mismatch");
    await mkdir(".data", { recursive: true });
    await writeFile(path, bytes);
  }
  return JSON.parse(bytes);
}
const aliases = {
  "Programming in C": "C Programming",
  "Databases (DBMS)": "DBMS",
  "Database Management Systems": "DBMS",
};
function clean(str = "") {
  return (str || "")
    .replace(/\u200b/g, "")
    .replace(/<\/?(?:br|pre|code|p)\s*\/?>/gi, "\n")
    .replace(/<[^>]*?\bsrc=["'][^"']+["'][^>]*>/gi, " [figure] ")
    .replace(/\[\/?latex\]/gi, "$")
    .replace(
      /<\/?(?:b|strong|i|em|span|div|ul|li|ol|table|tr|td|th|sup|sub|u)(?: [^>]*)?>/gi,
      " ",
    )
    .replace(/&nbsp;/g, " ")
    .replace(/&gt;/g, ">")
    .replace(/&lt;/g, "<")
    .replace(/&amp;/g, "&")
    .trim();
}
export const subjects = [...bank, ["Software Engineering"], ["Web Technology"]];
const recent =
  root + "anipriyo/gate-cse-pyq/ef920b45794449c55c77807759e4ad72991e6e63/";
function modern(x) {
  const names = {
    "Programming and Data Structures": x.topic.startsWith("C:")
      ? "C Programming"
      : "Data Structures",
    "Operating System": "Operating Systems",
    Databases: "DBMS",
    "Computer Organization and Architecture": "Computer Organization",
    "Engineering Mathematics": x.pp_subject,
  };
  const type = x.type.toLowerCase();
  const key = x.answer || {};
  const correctAnswer =
    type === "nat"
      ? [key.min + " to " + key.max]
      : (key.correctSet ?? [key.correct]).map((i) => "ABCD"[i] || "?");
  const markup = [x.text, ...(x.options || []), x.solution].join(" ");
  const images = Array.from(
    markup.matchAll(/src=["'](data\/img\/[^"']+)["']/g),
    (m) => ({ src: recent + m[1] }),
  );
  let index = 0;
  function figures(v) {
    return (v || "").replace(
      /<img\b[^>]*>/gi,
      () => "[figure " + ++index + "]",
    );
  }
  return normalize({
    ...x,
    subject: names[x.subject] || x.subject,
    subtopic: x.topic,
    type,
    correctAnswer,
    images,
    text: figures(x.text),
    options: (x.options || []).map(figures),
    explanation: figures(x.solution),
    sourceUrl: x.go_url || x.source_url,
  });
}

function normalize(x) {
  const old = x.branch === "IT";
  const s = subjects.findIndex(
    ([name]) => name === (aliases[x.subject] || x.subject),
  );
  if (s < 0) throw Error("Unknown subject " + x.subject);
  const type = old ? "mcq" : x.type;
  const choices =
    type === "nat"
      ? []
      : (x.options || []).map((o) => clean(o).replace(/^\([ABCD]\)\s*/, ""));
  const text = clean(old ? x.question_text : x.text);
  const answer = old ? [x.correct_answer] : x.correctAnswer || [];
  const review =
    !text ||
    !answer.length ||
    (type === "nat"
      ? !ranges(answer[0])
      : choices.length !== 4 ||
        choices.some((o) => !o) ||
        new Set(choices).size !== 4 ||
        answer.some((v) => !/^[ABCD]$/.test(v)) ||
        (type === "mcq" && answer.length !== 1));
  const source = old
    ? x.explanation.match(/https:\/\/gateoverflow\.in\/[^"'\s]+/)?.[0] ||
      x.primary_source_url
    : x.sourceUrl;
  const images = old
    ? Array.from(
        [x.question_text, ...x.options]
          .join(" ")
          .matchAll(/src=["'](https:\/\/[^"']+)["']/g),
        (m) => m[1],
      )
    : x.images
        .map(({ src }) => (src.startsWith("/images/") ? cs + src : src))
        .filter((src) => /^(https:\/\/|data:image\/png;base64,)/.test(src));
  return {
    s,
    key: "pyq-" + x.id,
    name: subjects[s][0],
    topic: x.subtopic && !old ? x.subtopic : x.chapter || "Other",
    year: x.year,
    paper: old ? "IT" : "CS",
    label: old
      ? "IT " + x.year + " · " + x.id.split("-").pop()
      : "CS " +
        x.year +
        (x.set ? " S" + x.set : "") +
        " · " +
        x.section +
        " Q" +
        x.number,
    type,
    choices,
    text,
    answer,
    review,
    source,
    images,
    why: old ? "" : clean(x.explanation),
  };
}
export async function archive() {
  const sets = await Promise.allSettled([
    load(
      cs + "/data/questions-all.json",
      "44a1e1def74e7b3f51fde7e58ee960539a1f7c454df42b3eda54e9a633c91c3e",
      "43887afbe7b08c41ec401cc0576424bdaa344f28",
    ).then((a) =>
      a.filter((x) => x.branch === "CSE" && x.year < 2014).map(normalize),
    ),
    load(
      recent + "data/pyqs.json",
      "ab75b7f0e76bbc6f3f19731e8d56ac7de717ac95d97b27570808bc8feb545a07",
      "7c40e03e9989927e9e8af9f79c5fe610ec95635e",
    ).then((a) => a.questions.map(modern)),
    load(
      it,
      "7b92f5ccd3b433f3a16f580858b9cea5e075a89ae9e2de8bf7d0633e3a00a25e",
      "958e266f732c29851ce13c447dd78b84a92b056d",
    ).then((a) => a.filter((x) => x.branch === "IT").map(normalize)),
  ]);
  return sets
    .flatMap((r) => {
      if (r.status === "fulfilled") return r.value;
      console.warn(r.reason.message);
      return [];
    })
    .sort((a, b) => b.year - a.year);
}
