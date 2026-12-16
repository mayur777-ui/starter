# Timed prototype workflow

Use the actual deadline. If the window is 2–3 hours, plan for two until more time is confirmed. These are targets for elapsed time, not waiting periods.

| Elapsed | Deliverable for a two-hour session |
| --- | --- |
| 0–5 min | Distill the brief into one concrete example with an expected result. List mandatory outcomes and choose the riskiest dependency to try first. |
| 5–15 min | Start the app. Try one real input against that dependency. Agree on the smallest data shape the screen needs. |
| 15–60 min | Make one action work from input to visible result. Check it in the browser. A temporary fixture can unblock UI work. Label it and replace it before claiming integration. |
| 60–95 min | Finish remaining required behavior. Exercise a bad input. Add one useful improvement only if required checks pass. |
| 95–120 min | Stop optional work. Walk through the core flow, fix blocking defects, restart and rehearse a one-minute demo. |

For shorter or longer tasks scale the checkpoints, keeping roughly the final fifth for verification. On a change of brief, update the affected check and preserve working code. If a dependency fails, isolate it and continue on independent work. A fallback that misses a mandatory requirement stays marked incomplete.

## Choose the shortest path

- Scheduling example — enter availability, compute overlaps and show valid slots. Try adjacent slots. Skip uploads, storage and AI unless requested.
- Analytics example — parse structured CSV rows, calculate one metric and show its source rows. Check a known total. Avoid using flattened preview text for calculations.
- Document example — reuse extraction, validate the requested fields and show supporting text. Mark missing evidence explicitly. Check unreadable input.

## Finish

Review the rendered user journey and the changed lines. Cut anything that adds work without improving the outcome. Run the checks in [AGENTS.md](../AGENTS.md#before-the-demo). Demonstrate the original input, the result and one recovery path. Explain one tradeoff and name any mocked or unverified part.

## Optional handoff

Keep progress in chat for a single session. When switching tools or pausing a build, create or update `TASK.md` at the repository root only if a handoff is useful. Preserve unrelated work and omit private data. Keep it short.

- Brief, remaining time and required deliverables
- Example input → expected result
- Last verified action and observed result
- Next file to edit, blockers and unverified behavior
