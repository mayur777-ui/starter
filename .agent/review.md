---
name: prototype-review
description: Review a timed full-stack prototype or starter before a demo or merge. Check the working journey, adaptation cost, design and engineering tradeoffs. Return evidence-ranked findings without changing the implementation.
---

# Prototype review

Invoke with **Read .agent/review.md and review the current branch for a two-hour prototype.** Add the brief, time remaining or PR number if available.

## Establish scope

1. Identify the branch, commit, base and local edits. Read AGENTS.md, the latest brief, any current handoff and the relevant README sections. Check the diff and the surrounding code. Treat a blank brief as a request to review the starter itself.
2. Name one user, action and observable outcome. If time is short, check startup and that journey first. State what could not be covered.
3. Keep the review read-only. Use a disposable copy, fresh local data, synthetic inputs and no live credentials. Preserve user edits and databases. Do not add tests, modify dependencies in the source tree, publish, merge or implement fixes during review.

## Inspect these 17 areas

For each, record evidence, a gap or why it does not apply. Follow actual imports and requests. Skip speculative production infrastructure.

1. **Architecture** — Trace one click through the API, business rule and storage back to the screen. Flag layers that obscure the path.
2. **Necessity** — For each changed block, ask what breaks if removed. Look for dead code, duplicated rules and state that can disagree. Account for validation and accessibility.
3. **Domain independence** — Mentally remove Folio. Find remaining note types, initial requests, labels, imports, table creation and startup assumptions. Identify the smallest safe removal order.
4. **Backend** — Check entry point, route prefixes, input and output limits, status codes and exception paths against clients.
5. **Frontend** — Follow loading, success, failure, retry and cancellation. Look for hidden state, stale lists, accidental overwrites and duplicate actions.
6. **UI and UX** — Inspect actual desktop and narrow layouts. Check hierarchy, readable contrast, focus order, visible labels, long content and actionable feedback. Prefer purposeful accents over gradients or a single hue. Distinguish observed friction from taste.
7. **AI** — Separate configured from working. Trace what leaves the device, consent, untrusted input, output validation, timeout, cost and fallback. Label simulated output. Confirm any mandatory AI outcome remains visible when unavailable.
8. **Data** — Check connection lifetime, constraints, ID reuse, stale writes, deletion, persistence after restart and query limits. Try two views of the same record in disposable storage.
9. **Setup** — Follow README from a clean copy. Check runtime versions, working directory, paths, port conflicts and startup order. List platforms actually run.
10. **Dependencies** — Map each direct dependency to an import, build step or developer command. Check setup cost and lockfiles. Identify optional dependencies that block unrelated tasks.
11. **Safety and recovery** — Check secrets, uploads, privacy, validation and irreversible actions. Use harmless malformed fixtures. Never print secrets or send private data.
12. **Performance** — Inspect repeated calls, unnecessary work on typing, blocking dependencies and payload size. Measure before claiming a slowdown.
13. **Agent instructions** — Compare AGENTS.md, .agent/prototype.md, .agent/review.md and README.md against actual commands and files. Flag conflicts, stale examples or duplicated work.
14. **Adaptability** — For screening, ATS, scheduling, HR chat, analytics, workflow automation and a non-AI app, name what survives, what changes and the first blocker. Distinguish a walkthrough from a completed build.
15. **Developer experience** — Locate where to change a field, add one endpoint and replace the screen. Count unrelated files that must change.
16. **Interview defense** — Ask why a choice fits the time limit, what was built during the session and what evidence supports the demo. Give one honest limitation.
17. **Functional verification** — Run the walkthrough below and compare the result with the initial outcome.

## Walkthrough

In a disposable copy run `node scripts/run.mjs setup`, then `npm --prefix frontend run build` and `node scripts/run.mjs dev`. Check both server logs and the browser. For Folio, save a synthetic note, reload, search, try an unreadable file with a draft present, recover, and delete only your own sample. Check an unavailable API and a missing provider. For a different product, substitute its primary action and likely failure. Stop only processes you started. Record any reused environment or skipped step.

## Report

Lead with the merge or demo recommendation. Order findings by impact. Each finding needs a file and line, trigger, observed or inferred consequence, smallest fix and whether to address it before the demo. Mark **P0** for a blocked core flow, **P1** for serious correctness, data loss or adaptation risk, **P2** for meaningful friction, and **P3** for optional cleanup. Mark removal candidates separately. Avoid inventing findings to fill a quota.

For a full review give points earned out of each weight and explain deductions. Adaptability 20, simplicity 15, UI/UX 15, AI flexibility 10, backend 10, frontend 10, setup 10, reliability 5, agent instructions 5. Treat scores as judgment. Leave unassessed categories unscored and report the assessed denominator. A score never overrides a demonstrated blocker.

Close with verification evidence, unverified behavior, the reuse map and the next change worth making. Keep the review separate from implementation.
