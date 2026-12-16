# Folio · full-stack prototype starter

React, TypeScript and Tailwind on Vite, with FastAPI and SQLite. The replaceable demo imports a document, previews editable text and saves searchable notes. Local mode needs no key.

## First run

Install Python 3.12 with SQLite 3.35+ and Node.js 22.12+ or 24 with npm. From the repository root on Windows, macOS or Linux run

```sh
npm run setup
npm run dev
```

Setup creates .venv, installs backend/requirements.txt and runs npm ci using the lockfile. It requires internet access and replaces node_modules. No environment activation or .env file is needed. Run setup again after dependency changes. For later starts use only npm run dev. Keep ports 5173 and 8000 free.

On Windows make sure python --version reports the right version. On macOS/Linux the launcher uses python3. Set PYTHON to your Python executable before setup if needed.

### Backend only

From the project root on Windows PowerShell run

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --reload-dir backend/app
```

On macOS/Linux use python3 for the first command and .venv/bin/python for the other two. The root requirements.txt includes backend/requirements.txt for compatibility. Edit dependency versions in the backend file only.

### Quick check

Open [Folio](http://127.0.0.1:5173) and [API docs](http://127.0.0.1:8000/docs). Click **Try sample**, save the excerpt, refresh, search for “pilot” and delete the note. Try uploading a small UTF-8 CSV, TXT or text PDF. Notes show the latest 100 entries. SQLite stores titles, output and timestamps in backend/workspace.db. No original files are retained by the app.

## Optional AI

Copy .env.example to .env in the root. Supply an OpenAI-compatible chat completions URL supporting JSON object mode, model name and API key. Restart both servers. Selecting the checkbox sends the full edited text to the configured service, which may charge per request. Use synthetic or approved data. The app has no login and is intended for localhost.

## Adapt and verify

- Replace the sample screen in frontend/src/main.tsx and keep requests in frontend/src/api.ts.
- Wire routers and lifespan hooks in backend/app/main.py. Use api/ for HTTP routes, schemas/ for Pydantic models, services/ for AI and parsing, core/ for configuration and db/ for persistence.
- SQLite creates backend/workspace.db and the notes table on startup. To replace the notes example, remove its router registration and initialization from main.py, then replace its API, schema, database module, tests and UI.
- Keep API tests in backend/tests/.
- Run `npm test` for isolated API tests and `npm run build` for type checking and a frontend build. The built assets still need a server routing /api to FastAPI.
- See [workflow](.agent/Skill.md), [maintenance](instruction.md) and [decisions](decision.md).
