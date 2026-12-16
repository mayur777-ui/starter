# Maintaining the starter

- Run commands from the repository root with the Python virtual environment active. Setup is in README.md.
- Keep the UI in frontend/src. Put HTTP details in api.ts. Split out components when reused. Keep pending, empty, success and failure states visible.
- Keep route validation and database access in backend/main.py for small changes. Use parameterized SQL. Extract a repository module when another entity needs persistence. Changing CREATE TABLE does not migrate an existing database.
- Keep file parsing and provider adapters in backend/services.py. Treat uploads and generated text as untrusted. Validate provider JSON. Never put secrets in Vite settings or logs. Use synthetic test data.
- Extend backend/test_app.py with each new behavior. Tests must use a temporary database and mocked provider. Avoid real network calls.
- Review git diff, run npm test and npm run build, then check the affected path in the browser. Document setup changes in README.md and design changes in decision.md.
