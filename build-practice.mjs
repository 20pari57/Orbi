import { writeFile } from "node:fs/promises";
import { archive, subjects as bank } from "./archive.mjs";

// The full question bank exceeds Vercel's uncompressed function response limit.
// Serve it as a static asset. Only the sync flag may depend on server secrets.
const papers = await archive();
if (papers.length !== 2679) {
  throw new Error(
    `Incomplete archive (${papers.length}/2679). Check the GitHub downloads above before deploying.`,
  );
}
await writeFile(
  "dist/practice.json",
  JSON.stringify({
    bank,
    papers,
    sync: Boolean(process.env.MONGODB_URI),
  }),
);
console.log(`Built practice.json with ${papers.length} questions.`);
