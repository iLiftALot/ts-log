# @dev-md/ts-log

## Working agreement

- NEVER modify code unless explicitly instructed. For analysis requests, explain specific changes; when identifying a problem, explain it and provide the exact drop-in fix, including the code being replaced and its location.
- When implementation details are unclear, start a Q&A before making dependent changes. Continue independent investigation while awaiting answers.
- Prioritize precise types and type hints. Never sacrifice specialized types for brevity or call weakened typing an optimization; explain how proposed type changes improve the contract.
- Always consult Context7 before generating code that uses non-standard libraries. Select other relevant MCP tools proactively.
- Preserve unrelated working-tree changes. Keep instruction changes within the requested configuration scope.

## Commands

Run from the repository root with the installed project tools:

| Purpose | Command |
| --- | --- |
| Check source without emitting files | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` |
| Check test code and type assertions | `./node_modules/.bin/tsc -p test/tsconfig.json` |
| Run runtime tests | `npm run test:logger` |
| Build JavaScript, declarations, and maps into `dist/` | `npm run build` |
| Check formatting without changing files | `npm run fmt:check` |

- Run both TypeScript checks and runtime tests for code/type changes. The runtime runner includes `types.type-test.ts`, but its execution does not enforce compile-time assertions.
- `dev`, `start`, and `typecheck:logger` currently reference missing `src/main.ts`, `dist/main.js`, and `tsconfig.logger.json`. Use the checks above; do not invent replacement targets or silently repair scripts during unrelated work.
- Formatting requires host-installed `dprint` and the personal config referenced by `dprint.jsonc`; the wrapper also uses Zsh, `rg`, and `awk`. `npm run fmt` writes files. Scope formatting to the intended change.
- `prepare` runs the build, so dependency installation can write `dist/`. Distinguish a successful no-emit check from an executed emitting build.

## Ownership and boundaries

- `src/index.ts` owns the package entrypoint; `src/AGENTS.md` covers source editing boundaries. `package.json` selects CommonJS with `dist/index.js` and `dist/index.d.ts`; TypeScript uses NodeNext resolution.
- `test/AGENTS.md` covers source-based runtime tests, type assertions, and isolation of process-global patches. Source tests do not establish that a packed package works.
- `.github/AGENTS.md` covers release automation; `scripts/AGENTS.md` covers the formatter wrapper. Root `REVIEW.md` records semantic review criteria.
- Edit source files rather than generated `dist/` artifacts. Package contents select `dist/`; check declaration output and package contents when changing entrypoints or packaging.
- Release automation uses `release-please-config.json` and `.release-please-manifest.json` to manage version/changelog updates. Keep these relationships intact when changing release behavior.
- Before release work, reconcile the registry settings in `package.json` and `.github/workflows/release.yml` with the user's intended destination. Do not infer it from just one file. Publishing requires a user request that authorizes publication.
- Keep shared instructions in `AGENTS.md`; each sibling `CLAUDE.md` links to it. Scoped files contain local additions only.
