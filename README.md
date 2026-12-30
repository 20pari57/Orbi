# Orbi

GATE CS & IT practice with 32 original drills and an on-demand community PYQ archive.

Use Node 24. Run `npm ci` then `npm run dev` to build React and serve it with Express on port 3000. Restart after edits. Run `npm test` to check archive coverage, data structure and grading.

On first startup the server downloads three pinned public JSON files from raw.githubusercontent.com, checks their SHA-256 digests and caches them in ignored .data/. Allow raw.githubusercontent.com and api.github.com on the first run. A second GitHub download path uses the same checksum if the first fails. Check the terminal for “Orbi year practice loaded 2679 of 2679 PYQs”. Use Retry download if the archive is incomplete. Once all questions arrive, the browser caches a copy for API outages. The app itself still needs a running server. A partial archive or just the original drills will be available during an outage. External figures and linked discussions require internet access.

## Coverage and limitations

| Community source | Scope | Entries |
| --- | --- | ---: |
| [studyGate](https://github.com/biswarup14/studyGate) via GATE Overflow | CS 2000–2013 | 994 |
| [anipriyo/gate-cse-pyq](https://github.com/anipriyo/gate-cse-pyq) via PracticePaper | CS 2014–2026 | 1495 |
| [gate-cse-pyq-archive](https://github.com/mandalejayesh10-stack/gate-cse-pyq-archive) | IT 2004–2008, partial | 190 |

Questions originate from GATE. The archives are third-party transcriptions for personal study. Their content is fetched locally and is excluded from this repository. Check rights before redistribution or hosting. Years are represented but completeness, tags and keys have not been independently verified. Question numbers follow archive ordering, which can differ from master papers. Consult linked sources for missing figures or solutions. IT entries link out for explanations.

Subjects open with All years selected, including undated drills. The two-column grid shows totals for each available exam year. Choose a year to answer inline, switch directly to another card, or press the active card again to clear the year. All years and Clear also remove just the year filter. Chapter, paper and type filters stay applied. The URL tracks selections, for example `/#subject=0&year=2024`. Refreshing the same tab restores submitted sheet answers. Year counts include review-only entries. Practice all skips 99 review-only entries with missing or ambiguous data. The other 2,580 support single choice, exact-set multiple select and inclusive numeric ranges. Software Engineering and Web Technology are legacy topics. Choose Original under All papers to isolate undated drills.

## Progress

Set MONGODB_URI in .env or in the server environment before startup to persist anonymous progress in orbi.progress. With Node 24 and a local .env file you can use `npm run build && node --env-file=.env server.mjs`. Otherwise the browser keeps progress locally. Each browser uses a random private identifier. Clearing local storage loses access. This study prototype has no accounts. Add authentication and rate limits before public deployment.

Original bank entries use subject and row indices. Append rows to preserve progress. PYQs use stable source IDs. Accuracy uses the latest answer per attempted question.

## Vercel

Use the repository root, Node 24 and the build command and output directory in `vercel.json`. The build downloads and verifies the archives and emits `dist/practice.json` as a public static file. An incomplete download fails the build. Confirm distribution rights before public hosting. No Express process or MongoDB connection is required for practice. To enable anonymous progress sync, configure MONGODB_URI as a server-side Vercel environment variable and redeploy. Never prefix this secret with VITE_. The state function uses the same orbi.progress collection as Express.

To check a deployment, open /practice.json and confirm it returns JSON. The home page should show 2,679 PYQs. If a build fails, check Vercel's build logs for the archive download that failed.
