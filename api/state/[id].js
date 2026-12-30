const { MongoClient } = require("mongodb");

let connection;
function connect() {
  if (!connection) {
    const client = new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 3500,
      maxPoolSize: 5,
    });
    connection = client.connect().catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

module.exports = async function state(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const id = req.query.id;
  if (typeof id !== "string" || !/^[a-f0-9]{32}$/.test(id))
    return res.status(400).end();
  if (!["GET", "PUT"].includes(req.method)) {
    res.setHeader("Allow", "GET, PUT");
    return res.status(405).end();
  }
  if (!process.env.MONGODB_URI) return res.status(503).end();
  if (req.method === "PUT") {
    const data = req.body;
    if (
      !Array.isArray(data?.saved) ||
      !Number.isFinite(data.time) ||
      !data.results ||
      typeof data.results !== "object" ||
      Array.isArray(data.results) ||
      JSON.stringify(data).length > 102400
    )
      return res.status(400).end();
  }
  try {
    const client = await connect();
    const records = client.db("orbi").collection("progress");
    const query = { _id: id };
    if (req.method === "PUT") {
      await records.updateOne(
        query,
        { $set: { state: req.body } },
        { upsert: true },
      );
      return res.status(200).json(req.body);
    }
    const record = await records.findOne(query);
    return res.status(200).json(record?.state ?? null);
  } catch {
    return res.status(503).end();
  }
};
