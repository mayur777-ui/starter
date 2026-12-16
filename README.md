# Folio · full-stack prototype starter

React, TypeScript and Tailwind on Vite, with FastAPI and SQLite. The replaceable demo imports a document, previews editable text and saves searchable notes. Local mode needs no key.

## First run

Install Python 3.12 with SQLite 3.35+ and Node.js 22.12+ or 24 with npm. From the repository root on Windows, macOS or Linux run

```sh
node scripts/run.mjs setup
node scripts/run.mjs dev
```

Setup creates `backend/.venv`, installs backend/requirements.txt and runs npm ci inside frontend using its lockfile. It requires internet access and replaces frontend/node_modules. No environment activation or `backend/.env` file is needed for local mode. Run setup again after dependency changes. For later starts use only node scripts/run.mjs dev. Keep ports 5173 and 8000 free.

On Windows make sure python --version reports the right version. On macOS/Linux the launcher uses python3. Set PYTHON to your Python executable before setup if needed.

If updating an older checkout, run setup again to create the backend virtual environment rather than moving the old one. If you already use optional AI, move your existing root `.env` to `backend/.env` without overwriting an existing file.

### Backend only

From the project root on Windows PowerShell run

```powershell
python -m venv backend/.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\backend\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --reload-dir backend/app
```

On macOS/Linux use python3 for the first command and `backend/.venv/bin/python` for the other two. Edit dependency versions in `backend/requirements.txt`.

### Quick check

Open [Folio](http://127.0.0.1:5173) and [API docs](http://127.0.0.1:8000/docs). Click **Try sample**, save the excerpt, refresh, search for “pilot” and delete the note. Try uploading a small UTF-8 CSV, TXT or text PDF. Notes show the latest 100 entries. SQLite stores titles, output and timestamps in backend/workspace.db. No original files are retained by the app.

## Architecture

- Vite proxies `/api` to FastAPI during development. This keeps browser requests on one origin. A deployed build needs its own API routing.
- Run from the root so Python resolves `backend.app`. Keep dependencies in `backend/requirements.txt`. The scripts select the local virtual environment.
- SQLite keeps the demo self-contained. Folio uses increasing IDs to prevent stale tabs from deleting replacement notes. After a write, one extra read refreshes the list.
- Imports support text PDFs up to 30 pages, UTF-8 TXT and CSV. Limits are 5 MB and 50,000 extracted characters. Scans require OCR. Local mode saves the first 320 characters.

## Optional AI

Copy `backend/.env.example` to `backend/.env`. Supply an OpenAI-compatible chat completions URL supporting JSON object mode, model name and API key. Restart both servers. Selecting the checkbox sends the full edited text to the configured service, which may charge per request. Use synthetic or approved data. The app has no login and is intended for localhost.

Call these synchronous helpers from a regular FastAPI `def` route, outside database transactions. Use `generate_text(prompt, text)` for free text. For a typed result, supply a Pydantic model.

```python
from pydantic import BaseModel
from .ai import generate_structured

class ActionItems(BaseModel):
    items: list[str]

def extract_actions(text: str) -> list[str]:
    result = generate_structured("Extract only explicit action items.", text, ActionItems)
    return result.items
```

Validation checks the shape of the response. Verify factual claims against the input.

## Replace Folio

1. Create `frontend/src/App.tsx` with a named App export. Change the import in `frontend/src/main.tsx` to `./App`. Update the title in `frontend/index.html`. The whole `frontend/src/folio/` folder can now be removed.
2. Remove the two lines mentioning folio_router from `backend/app/main.py`. Now remove `backend/app/folio.py`. This also stops automatic notes table setup. Existing data stays on disk.
3. Add your endpoint in `backend/app/routes.py`. The shared API client, status, extraction, database connection and AI helpers remain available.

If keeping Folio, startup upgrades the original notes table in a transaction to prevent deleted note IDs from being reused. Back up any custom database before starting. The upgrade rejects unrecognized legacy schemas.

## Work with a coding assistant

Give the assistant your brief and time limit in chat. If it needs an explicit starting point, use one of these prompts.

- **Build** — Read [AGENTS.md](AGENTS.md) and the [prototype workflow](.agent/prototype.md). Identify what to reuse, replace and defer. Build the main action first and verify it in the browser.
- **Review** — Read the [review guide](.agent/review.md). Review this branch against the brief and report findings without editing.

Use `npm --prefix frontend run build` for type checking and a frontend build. Use `npm --prefix frontend run format` to format frontend sources.
