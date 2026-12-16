# TodoMVC build prompt

Fill it as described in [README.md](README.md). Everything below the next line is the prompt.

---

Build TodoMVC. This prompt is shared word for word with a second build, except the STACK section.

## Task
Build a complete TodoMVC app that follows the official TodoMVC app spec (https://github.com/tastejs/todomvc/blob/master/app-spec.md): the standard markup and class names (`.new-todo`, `.todo-list li`, `.toggle`, `.toggle-all`, `.edit` on double-click, `.destroy`, `.todo-count`, `.filters` with `#/`, `#/active`, `#/completed`, `.clear-completed`), trimming, editing with Enter/Escape/blur, persistence in localStorage, hash routing, and the standard TodoMVC look (you may write the CSS yourself; don't fetch it). Write it the way a strong engineer on this stack would for production. A benchmark harness will drive it with Playwright and measure size, load (Lighthouse mobile), time and DOM mutations for adding 1,000 todos, toggle all, filters and clear completed, so it must be correct and fast in the stack's normal idiom. Do not add benchmark-specific tricks.

## STACK (keep one)

### STACK: tilesAndButtons
tilesAndButtons, the way this repo builds UI: native Custom Elements, zero runtime dependencies, no build step (native ES modules, an import map if needed). Read first and follow: AGENTS.md and ARCHITECTURE.md in the tilesAndButtons folder on `main` (efficient by design; the "Updating the DOM" patterns: event to node, build once then update, lists move existing nodes keyed by id, components own their updates, no innerHTML rebuilds, no re-render-and-diff). Use the published npm packages `@tilesbuttons/theme@0.1.0` and `@tilesbuttons/components@0.1.0` where they genuinely fit (theme tokens at least; components only if they fit TodoMVC markup); install them into the app folder's package.json and serve the files the import map points to straight from node_modules (no bundler). If a package can't be used cleanly, say why in your report; that is a finding, not something to hack around.

### STACK: React
React, current idiomatic setup: Vite, React 19 with the React Compiler (babel-plugin-react-compiler), function components and hooks, no state library unless a strong React engineer would use one for this. Production build (`npm run build` to `dist/`), pin exact versions. After it works, do a separate review pass as a senior React engineer would (keys, effects, memo needs, the Compiler's output, bundle) and apply the fixes; list them in the report.

## Where
Work ONLY in this git worktree (branch `{{BRANCH}}`, from main):
{{WORKTREE}}
[tb] App folder: `{{APP_FOLDER}}` (servable as a static folder; `index.html` at its root). Don't create other bench folders. Never touch the main checkout at {{MAIN_CHECKOUT}}.
[react] App folder: `{{APP_FOLDER}}` (the harness serves `{{APP_FOLDER}}dist/`; set Vite `base: './'`). Don't create other bench folders. Never touch the main checkout at {{MAIN_CHECKOUT}}. Read PRACTICES.md for repo rules (tests, lint, commits); its rule 17 is about this repo's own stack, so for React follow React's idiom instead.

## Done
[tb] - Pure logic (the todo store, filtering, persistence) in a module with no DOM, with `node --test` unit tests next to it.
[react] - Pure logic (the todo store/reducer, filtering, persistence) in a module with no DOM, with unit tests (`node --test` or Vitest).
- Check behaviour with the bench harness spec check: run `node run.mjs <name> <folder>` in `bench/todomvc/harness` (or its `spec.mjs`), instead of writing your own Playwright script.
[tb] - Repo ESLint clean (`npx eslint {{APP_FOLDER}}`), pre-commit passes; commit node_modules? No: add a .gitignore, but commit package.json and the lockfile.
[react] - Repo ESLint clean for your source files if the repo config can parse JSX; if not, say so and use the app's own lint. Pre-commit passes. Add a .gitignore for node_modules and dist; commit package.json and the lockfile, not dist.
- `git branch --show-current` prints `{{BRANCH}}` before you commit. Commit with `git -c user.email=webrealizer+github@gmail.com commit`, message ending:
Closes #{{TICKET}}

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
- No push, no PR, no issue comments.

## Report (short)
[tb] Commit hash; files and line counts (your code only); dependencies (runtime and dev) with installed size; what you used from the tilesAndButtons packages and what got in the way; how the list update works; anything in the stack that made the task harder or slower to write; your own wall-clock time estimate.
[react] Commit hash; files and line counts (your code only); dependencies (runtime and dev) with installed size and build time; the review-pass fixes; how the list update works; anything in the stack that made the task harder or slower to write; your own wall-clock time estimate.
