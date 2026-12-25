# Test editing

- Tests resolve `src/*` through the root TypeScript path mapping inherited by `test/tsconfig.json`; they exercise source rather than `dist/` or an installed package.
- Put runtime regressions in `logger.test.ts` and compile-time assertions in `types.type-test.ts`. The root commands include separate runtime and compiler checks; a runner pass alone does not validate type assertions.
- Reuse environment/console capture helpers and restore stream descriptors and other global patches in `finally` or hooks. Do not introduce concurrent tests that overlap these process-global mutations.
- Use an isolated subprocess for import-time initialization checks, following the existing inspection-default regression.
- Use fixed instants and explicit offsets for timezone, DST, and precision tests rather than relying on the current clock.
