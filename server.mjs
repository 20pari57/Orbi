import { gzipSync } from "node:zlib";
import { existsSync } from "node:fs";
if (existsSync(".env")) process.loadEnvFile(".env");
import { archive, subjects as bank } from "./archive.mjs";
let pyqs, details, papers, compressed;
function setBank(entries) {
  pyqs = entries;
  details = new Map(pyqs.map((x) => [x.key, x]));
  papers = pyqs.map(({ text, choices, answer, why, images, ...summary }) => ({
    ...summary,
    preview: text.length > 175 ? text.slice(0, 175) + "…" : text,
  }));
  compressed = gzipSync(
    JSON.stringify({ bank, papers: entries, sync: !!records }),
  );
  console.log("Orbi year practice loaded", entries.length, "of 2679 PYQs");
}
import express from "express";
import { MongoClient } from "mongodb";
const app = express();
let client;
try {
  let uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("Set MONGODB_URI to enable sync");
  client = await new MongoClient(uri, {
    serverSelectionTimeoutMS: 3500,
  }).connect();
} catch (e) {
  console.warn("MongoDB unavailable, browser storage only", e.message);
}
const records = client?.db("orbi").collection("progress");
setBank(await archive());
app.use(express.json());
let refreshing;
app.post("/api/practice/retry", async (req, res) => {
  if (pyqs.length < 2679) {
    refreshing ??= archive()
      .then(setBank)
      .finally(() => (refreshing = null));
    await refreshing;
  }
  res.json({ count: pyqs.length });
});
app.get("/api/practice", (req, res) => {
  res.set("Cache-Control", "no-store").vary("Accept-Encoding");
  if (req.acceptsEncodings("gzip"))
    return res.type("json").set("Content-Encoding", "gzip").send(compressed);
  res.json({ bank, papers: pyqs, sync: !!records });
});
app.get("/api/paper/:subject/:year", (req, res) => {
  const items = pyqs.filter(
    (q) =>
      String(q.s) === req.params.subject && String(q.year) === req.params.year,
  );
  if (!items.length) return res.sendStatus(404);
  res.json(items);
});
app.get("/api/question/:key", (req, res) =>
  details.has(req.params.key)
    ? res.json(details.get(req.params.key))
    : res.sendStatus(404),
);
app.get("/api/bank", (req, res) => res.json({ bank, papers, sync: !!records }));
app.use("/api/state/:id", async (req, res) => {
  const _id = req.params.id;
  if (!records || !/^[a-f0-9]{32}$/.test(_id)) return res.sendStatus(400);
  if (req.method === "PUT")
    await records.updateOne(
      { _id },
      { $set: { state: req.body } },
      { upsert: true },
    );
  res.json((await records.findOne({ _id }))?.state ?? null);
});
app.use(express.static("dist"));
app.listen(process.env.PORT || 3000, "0.0.0.0", () =>
  console.log(
    "Orbi year practice ready at http://localhost:" +
      (process.env.PORT || 3000),
    "MongoDB:",
    !!records,
  ),
);
