## Commit messages (Conventional Commits)

- Format: `<type>: <imperative summary>` --- **no scope**, **no emojis**.
- Types: `feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert`.
- Summary ≤ 72 chars. Use `!` or a `BREAKING CHANGE:` footer for breaking changes.
- Examples:
  - `feat: Add refresh token endpoint`
  - `fix: Correct button focus ring`
  - `refactor!: Remove legacy parser`

PRs should follow the same naming style

## Setup (run before any scripts)

- Node: **v22.18.0** (from `.nvmrc`)
- Package manager: **npm**
- Docker (for dev env): **v28+**

```sh
nvm use
npm ci            # install dependencies (must be done before any scripts)
npm run init
```

## Golden rules

- **Install dependencies before running scripts.**
- **After every commit, run `npm run sync`.**
- **`npm run test:sync` and `npm run qa` must pass** before pushing (CI depends on this).
- Prefer clarity over cleverness; reuse existing patterns.
- Always use full name variables
- Fix problems with thoughtful refactoring: avoid shortcuts or adding bandaids
- Always report bugs if they cannot be fixed as part of the current task
- Keep test files, documentation, and copilot instructions up to date as part of each task
- Avoid solutions that increase code complexity
- Prefer throwing errors to covering unusual edge cases
- Testing: **Vitest only** (no Jest).

## Core commands

```sh
npm run sync        # sync env + i18n (run after every commit)
npm run test:sync   # validates sync scripts (must PASS)
npm run qa          # lint + typecheck + unit tests (must PASS)
npm run lint
npm run typecheck
npm run test
```

## Nx basics

```sh
nx affected --base=<base> --target=<target>
nx run <project>:<target>
nx run-many -t <target>
nx show project <project> --json
```

## Pre-push & CI

- Husky runs a **sync guard**: `npm run sync`; if it changes files, the push is blocked --- **sync & commit first**.
- Husky then runs `nx affected` for `lint`, `typecheck`, and `test`.
- CI mirrors this flow, so **`npm run test:sync` and `npm run qa` must pass** locally.
