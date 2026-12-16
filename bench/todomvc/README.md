# TodoMVC bench

The same TodoMVC built on two stacks (tilesAndButtons and React) by an agent, then measured by the [harness](harness/README.md). Folders: `tilesandbuttons/`, `react/`, `harness/`.

Findings from the first run: [REPORT.md](REPORT.md).

## The build prompt

[prompt.md](prompt.md) is the prompt both builds get. The Task section is shared word for word. Only the STACK section differs.

To fill it:
1. Copy everything below the `---` line.
2. Keep one `### STACK:` section and delete the other. Rename the `## STACK (keep one)` heading to `## STACK`.
3. Lines that start with `[tb]` or `[react]` are per stack. Keep the ones for your stack, delete the others, and remove the `[tb] ` or `[react] ` prefix.
4. Replace the placeholders: `{{BRANCH}}` (the worktree branch), `{{WORKTREE}}` (its path), `{{MAIN_CHECKOUT}}` (the checkout the agent must not touch), `{{APP_FOLDER}}` (for example `bench/todomvc/tilesandbuttons/`) and `{{TICKET}}`.
5. Give it to a coding agent in an empty worktree.

To run the result: `cd harness && npm install`, then `node run.mjs <name> <folder>` (see the harness README). The prompt tells the agent to use the same check.
