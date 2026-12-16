# Decision log

These choices describe the starter. Retain only what serves the current brief. Track temporary scope cuts and progress in [TASK.md](TASK.md).

## 001 · Separate React and FastAPI processes — accepted

The prototype needs Python document tooling and a typed browser interface. Vite proxies /api locally so the browser uses one origin. Deployment will require a reverse proxy or a different hosting setup.

## 002 · Local SQLite via sqlite3 — accepted

A single laptop needs persistence with no external services. A short connection per query and explicit SQL keep setup small. Move to migrations and a managed database before concurrent multi-user operation.

## 003 · Explicit AI opt-in — accepted

The demo must work without credentials. Default to a 320-character excerpt and label it accurately. The optional provider receives full input only when the checkbox is selected. Enforce output shape and report upstream failures. Review data handling before using real records.

## 004 · Small document limits — accepted

Support text PDFs up to 30 pages, UTF-8 TXT and CSV. Limit processing to 5 MB and 50,000 extracted characters. This local parser has no OCR or isolation. Add ingress limits and isolated workers before exposing uploads publicly.

## 005 · FastAPI package and setup — accepted

Keep feature-specific routes, models, services and SQL separate under backend/app/. Initialize the sample table once during application startup. This adds small modules but lets a new prototype replace the sample without rewriting connection handling. The root npm scripts select a repository-local virtual environment. Keep Python dependencies in backend/requirements.txt and include them from the root file to avoid maintaining duplicate lists.

## 006 · Flat application modules — accepted

Refines 005. Keep the five endpoints in routes.py and the SQLite helpers in database.py. Use direct imports so a reader can trace each dependency. Run from the repository root so Python resolves backend.app as a namespace package. The prototype uses a manual demo walkthrough and needs no package markers for test discovery. Split modules into subpackages when separate features need independent routes or storage.

## 007 · Isolate Folio — accepted

Supersedes the endpoint layout in 006. Keep the notes router, table lifecycle and output schema together in folio.py. Its UI lives in frontend/src/folio. A new brief can replace both without changing the shared HTTP, AI or database helpers. Use AUTOINCREMENT to prevent stale tabs from deleting replacement rows. Reload the latest notes after a write so the UI recovers from failed reads. This costs one extra local request per write.

## Adding decisions

Record a choice here only if it changes how future contributors should build or run the project. Use one short entry with the next number, choice, reason, tradeoff and when to reconsider. Reference any decision it replaces.
