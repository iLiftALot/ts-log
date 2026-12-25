# Copilot review adapter

Shared working instructions live in [AGENTS.md](../AGENTS.md) and its scoped children. Review policy lives in [REVIEW.md](../REVIEW.md); apply that policy when reviewing changes. Keep policy changes in those source files and update these adapters to match.

For code reviews:

- Use the matching `.github/instructions/*.instructions.md` files to focus the review on the affected contracts.
- Explain concrete regressions against the intended behavior and precise type contracts. Do not treat successful compilation or a runtime test pass as proof of preserved consumer typing or packaged-artifact compatibility.
- Follow the ignore guidance in `REVIEW.md`: skip formatter-only findings and unrelated pre-existing differences; identify the source/configuration owner of generated-output problems.
