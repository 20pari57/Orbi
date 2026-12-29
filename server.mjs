import express from "express";
import { MongoClient } from "mongodb";
import { bank } from "./bank.mjs";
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
app.use(express.json());
app.get("/api/bank", (req, res) => res.json({ bank, sync: !!records }));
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
  console.log("Orbi started. MongoDB:", !!records),
);
