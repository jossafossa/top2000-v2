# CLAUDE.md

## Git

- Never use a git worktree in this project. Work in this folder. A branch is fine.
- `dist/` is committed. Rebuild it with `pnpm build` in its own commit, `chore: Rebuild dist`.

## Checks

- There are no tests. Run `npx tsc -b` and `npx eslint .`, and look at the change in a browser.
- To see what happens during the Top 2000, search for `debug` in the app and change the clock.
