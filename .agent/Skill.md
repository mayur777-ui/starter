# Prototype workflow

Read instruction.md and decision.md before changing the project.

1. Identify one user, one task and the observable result. Write a realistic sample and one failure case. Check which tools and prepared code the task permits.
2. Sketch the smallest input and response. Add a Pydantic model and a matching TypeScript type. Keep routes under /api to use the Vite proxy.
3. Implement the main action in backend/app/services/, expose it through backend/app/api/ and register the router in backend/app/main.py and call it through frontend/src/api.ts. Replace the example notes screen when it no longer fits.
4. Run one example through the browser before adding optional features. Preserve the input on failure and surface a useful error.
5. Test malformed input, empty output and an unavailable provider. Verify the demo with synthetic data. Run npm test and npm run build.
6. Record consequential choices in decision.md. For handoff, show the working flow, one limitation and how you verified it.

For a two-hour exercise, reserve the last 25 minutes for testing and a short walkthrough. Remove unused sample features before presenting.
