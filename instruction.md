# Maintaining the starter

- Run commands from the repository root after npm run setup. Setup is in README.md.
- Keep the UI in frontend/src. Put HTTP details in api.ts. Split out components when reused. Keep pending, empty, success and failure states visible.
- Register routers and startup hooks in backend/app/main.py. Put routes in backend/app/api/, validation in schemas/, settings in core/ and persistence in db/. Use parameterized SQL. Changing CREATE TABLE does not migrate an existing database.
- Keep file parsing and provider adapters in backend/app/services/. Treat uploads and generated text as untrusted. Validate provider JSON. Never put secrets in Vite settings or logs. Use synthetic test data.
- Extend backend/tests/test_app.py with each new behavior. Tests must use a temporary database and mocked provider. Avoid real network calls.
- Review git diff, run npm test and npm run build, then check the affected path in the browser. Document setup changes in README.md and design changes in decision.md.
