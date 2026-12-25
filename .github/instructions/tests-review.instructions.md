---
applyTo: "test/**/*.ts,test/tsconfig.json"
excludeAgent: "cloud-agent"
---

# Test review focus

Apply the testing criteria in [REVIEW.md](../../REVIEW.md) and use [test/AGENTS.md](../../test/AGENTS.md) for test-isolation and source-resolution context.

- Check that coverage supports the contract being changed: runtime assertions for behavior and compiler assertions for type precision. Executing `types.type-test.ts` through the runtime runner does not enforce its type assertions.
- Account for the current type-coverage boundary: integer helper checks do not prove `FileURL` factory or logger-option typing is preserved.
- Source imports exercise `src/`, so do not accept source-suite success as packaged-artifact evidence for entrypoint, module-format, build, or packaging changes.
- Assess test changes against the scoped isolation rules so leaked environment, console, or stream patches and overlapping global mutations do not invalidate regression evidence.
