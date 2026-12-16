# Folio · full-stack prototype starter

React, TypeScript and Tailwind on Vite, with FastAPI and SQLite. The replaceable demo imports a document, previews editable text and saves searchable notes. Local mode needs no key.

## Run on Windows

Use Python 3.12, Node.js 22.12+ or 24, and npm. From the project root in PowerShell run

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
npm ci
npm run dev
```

On macOS or Linux use python3 to create the environment and activate with `source .venv/bin/activate`. Reactivate in each new terminal. Keep ports 5173 and 8000 free.

Open [Folio](http://127.0.0.1:5173) and [API docs](http://127.0.0.1:8000/docs). Click **Try sample**, save the excerpt, refresh, search for “pilot” and delete the note. Try uploading a small UTF-8 CSV, TXT or text PDF. Notes show the latest 100 entries. SQLite stores titles, output and timestamps in backend/workspace.db. No original files are retained by the app.

## Optional AI

Copy .env.example to .env in the root. Supply an OpenAI-compatible chat completions URL supporting JSON object mode, model name and API key. Restart both servers. Selecting the checkbox sends the full edited text to the configured service, which may charge per request. Use synthetic or approved data. The app has no login and is intended for localhost.

## Adapt and verify

- Replace the sample screen in frontend/src/main.tsx and keep requests in frontend/src/api.ts.
- Define routes in backend/main.py and reusable functions in backend/services.py.
- Run `npm test` for isolated API tests and `npm run build` for type checking and a frontend build. The built assets still need a server routing /api to FastAPI.
- See [workflow](.agent/Skill.md), [maintenance](instruction.md) and [decisions](decision.md).
