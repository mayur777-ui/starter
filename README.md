# Folio · full-stack prototype starter

React, TypeScript and Tailwind on Vite, with FastAPI and SQLite. The replaceable demo imports a document, previews editable text and saves searchable notes. Local mode needs no key.

## Start a new prototype

Give the coding assistant the brief and available time in chat or paste them into [TASK.md](TASK.md). Use this prompt in tools that do not automatically load [AGENTS.md](AGENTS.md).

> Read AGENTS.md and TASK.md. Use the brief below. Identify what to reuse, replace and defer. Build the most important user action first, verify it in the browser and keep the handoff current. Report anything that still uses sample data.

For a new brief, clear stale task details after preserving any work you need. For an ongoing brief, resume from the last verified check. The [timed workflow](.agent/Skill.md) is a Markdown guide and needs no installation.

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

## Adapt and verify

Use the [code map](instruction.md) to replace sample features. Use the quick check above to verify the running app. Run `npm run build` for type checking and a frontend build. Built assets need a server routing /api to FastAPI. Use `npm run format` to format frontend sources. For a pre-demo review, ask your assistant to read [reviews/skill.md](reviews/skill.md). See the [decision log](decision.md) for tradeoffs.
