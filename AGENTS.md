# Start here

For a new prototype, read [TASK.md](TASK.md) and the latest user brief first. Folio is an example, not a requirement. If a brief is supplied in chat, fill the short task card yourself. If both are blank, ask for the brief. For routine edits, go straight to the affected code.

1. Name the user, the action and the result they must see. Define the outcome the user should see in the demo. Respect the assessment rules, deadline and requested deliverables.
2. Check the current branch, working changes and relevant files. Preserve existing user edits. Reuse working pieces, replace irrelevant demo behavior and skip unused layers.
3. Give a short plan and begin unless the user requested review first. State reversible assumptions. Ask only when a missing answer blocks the core outcome or requires permission.
4. Use the [timed workflow](.agent/Skill.md) for a new build. Consult the [code map](instruction.md) for the layer being changed. Read the [setup guide](README.md) or [decision log](decision.md) only as needed.

Keep this a working prototype. Do not add automated tests, test tooling or empty package markers. Verify the main flow directly in the running app. Add a module only when it simplifies the current feature.

For UI work, read the [design and code review](instruction.md#design-and-code-review) before implementation. Choose the layout for the user's task. Avoid gradients and monochrome templates. Every change needs a specific purpose. Before handoff, remove anything you cannot justify and review the rendered result.

Returning mid-task? Check the last verified result in TASK.md against the current code. Resume at the next unfinished check. Keep updates short enough for another developer to act on immediately.
