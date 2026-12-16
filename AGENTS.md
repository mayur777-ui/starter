# Working on the prototype

Use the latest brief and deadline. Folio is a replaceable example. Check the branch, diff and relevant files first. Preserve existing work and respect assessment rules.

- **New build** — use the [prototype workflow](.agent/prototype.md). Identify one user, action and visible result. State what to reuse, replace and defer. Start after a short plan unless the user wants to review it first.
- **Small edit** — go directly to the affected code. Ask only about missing information that blocks progress or requires permission.
- **Review** — use the [read-only review guide](.agent/review.md). Report findings before making changes.
- **Resume** — if a task handoff exists, confirm it matches the current brief and code before continuing.

Keep changes proportionate to a timed demo. Add a module only when it simplifies the feature. Do not add automated tests, test tooling or empty package markers.

## Code map

| Need | Where to work |
| --- | --- |
| New screen | Point the import in `frontend/src/main.tsx` at your own App. Folio's editor and list live in `frontend/src/folio/`. Update `frontend/index.html` and reuse `frontend/src/style.css`. |
| API call | Use `api<T>("slots")` from `frontend/src/api.ts` for JSON at /api/slots. Use `api<void>` for 204 or 205. Use fetch directly for streams and downloads. |
| Server behavior | Add routes to `backend/app/routes.py` under its existing /api prefix. Keep small request models near their handlers. Register separate feature routers in `main.py` only when needed. |
| Persistence | Use `connection()` from `backend/app/database.py` and parameterized SQL. Own table setup in the feature router. Preserve existing data. |
| Uploads or AI | Reuse `extract` in `backend/app/documents.py` for readable previews. Use `generate_text(prompt, text)` or `generate_structured(prompt, text, Model)` from `ai.py`. Keep the instructions and schema specific to the task. |

For a different domain, follow the [Folio removal steps](README.md#replace-folio). Leave unrelated code alone.

## Design and code review

- Start with a sentence in the user's words. What are they trying to finish, and how will they know it worked? Put the input, main action and result in that order. Use a table for comparisons, a timeline for schedules or an editor for writing. Choose what fits this brief.
- Give one action visual priority. Use typography, spacing and alignment to group related controls. Avoid gradients, single-hue washes, ornamental panels, placeholder metrics and repeated cards without a grouping purpose.
- Use neutral surfaces, readable ink and distinct accents with consistent roles. Pair color with words or icons. Keep labels visible after typing. Explain consequential behavior such as truncation or external data sharing before submission.
- Inspect the rendered screen on a phone and laptop. Try keyboard navigation, long content, empty results, failure and recovery. Check focus, contrast, overflow and whether success is visible without hunting. Fix the most disruptive issue first. Record what was actually checked. A human sign-off requires a real reviewer.
- For every changed block, identify the requirement, failure prevented or maintenance constraint it serves. Ask what breaks if it disappears. Remove dead code, redundant state, speculative abstractions, unused imports and dependencies. Keep validation and accessibility. Explain non-obvious tradeoffs once where they matter. Skip comments that restate syntax.

## Before the demo

- Show the primary action immediately. Handle pending, empty, success and error states. Preserve inputs on failure.
- Use synthetic data. Keep keys server-side. Treat uploads and model output as untrusted. Confirm permission before sending data externally. Label local, simulated and live results accurately.
- Run `node scripts/run.mjs dev` from the root. Walk through the main action and one recovery path in the browser. For UI changes, run `npm --prefix frontend run build`.
