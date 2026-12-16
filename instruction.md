# Code map for adapting the starter

Start with the smallest change that satisfies the brief. Paths are relative to the repository root.

| Need | Where to work |
| --- | --- |
| New screen | Replace Folio's notes controls and initial fetches in `frontend/src/main.tsx`. Keep the React mount. Update the title in `frontend/index.html` and reuse `frontend/src/style.css`. |
| API call | Keep `api<T>` in `frontend/src/api.ts`. Replace the Note type as needed. Pass a path such as `slots` to reach `/api/slots`. The helper expects a JSON response. |
| Server behavior | Under `backend/app/`, define inputs in `schemas/`, logic in `services/` and routes in `api/`. Register the router once in `main.py` with the /api prefix. |
| Persistence | Reuse `backend/app/db/session.py` for parameterized SQL. Set up tables in the lifespan hook. Preserve existing data. CREATE TABLE IF NOT EXISTS does not migrate old tables. |
| Uploads or AI | Inspect `backend/app/services/documents.py` and `ai.py`. The sample AI function returns a summary. Adapt the prompt and validated response schema together for other outputs. |

When dropping notes, remove its router and database initializer together. Replace affected tests and check for stale sample labels. Leave unrelated code alone.

## Design and code review

- Start with a sentence in the user's words. What are they trying to finish, and how will they know it worked? Put the input, main action and result in that order. Use a table for comparisons, a timeline for schedules or an editor for writing. Choose what fits this brief.
- Give one action visual priority. Use typography, spacing and alignment to group related controls. Avoid gradients, single-hue washes, ornamental panels, placeholder metrics and repeated cards without a grouping purpose.
- Use neutral surfaces, readable ink and distinct accents with consistent roles. Pair color with words or icons. Keep labels visible after typing. Explain consequential behavior such as truncation or external data sharing before submission.
- Inspect the rendered screen on a phone and laptop. Try keyboard navigation, long content, empty results, failure and recovery. Check focus, contrast, overflow and whether success is visible without hunting. Fix the most disruptive issue first. Record what was actually checked. A human sign-off requires a real reviewer.
- For every changed block, identify the requirement, failure prevented or maintenance constraint it serves. Ask what breaks if it disappears. Remove dead code, redundant state, speculative abstractions, unused imports and dependencies. Keep validation, accessibility and tests. Explain non-obvious tradeoffs once where they matter. Skip comments that restate syntax.

## Before the demo

- Show the primary action immediately. Handle pending, empty, success and error states. Preserve inputs on failure.
- Use synthetic data. Keep keys server-side. Treat uploads and model output as untrusted. Confirm permission before sending data externally. Label local, simulated and live results accurately.
- Add a focused test under `backend/tests/` for changed behavior. Isolate databases and mock providers. Run `npm test` and `npm run build` from the root. Verify one success and one failure in the browser. Report skipped checks.
