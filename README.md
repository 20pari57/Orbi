# Orbi
GATE CS & IT practice with 32 original sample MCQs. No past papers are bundled.

Use Node 24. Run `npm ci` then `npm run dev` to build React and serve it with Express on port 3000. Restart that command after edits. Run `npm test` to validate the bank.

Set MONGODB_URI in the server environment before startup to persist anonymous progress in orbi.progress. Otherwise the browser keeps progress locally. Each browser uses a random private identifier. Clearing local storage loses access. This is a study prototype without user accounts. Add authentication and rate limits before public deployment.

Each row in bank.mjs represents one chapter with a single MCQ and a zero-based answer index. Append subjects and rows to preserve stored progress identifiers. Accuracy uses the latest answer per attempted question.
