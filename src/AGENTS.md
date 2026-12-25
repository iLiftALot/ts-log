# Source editing

- Keep package-root exports in `index.ts` distinct from helpers exported by `caller.ts`, `color.ts`, `date.ts`, `url.ts`, and `types.ts`. Tests import helpers directly; that does not make them package-root exports.
- When adding logger wrappers, revisit the frame index in `getCallerInfo` and caller-location coverage: its default assumes the existing call chain.
- Coordinate `CallerInfo` changes with `FileURL` factories. Keep numeric brands, literal unions, coordinate generics, and runtime validators consistent when changing types or accepted inputs.
- Keep date arithmetic and serialization in `date.ts`, ANSI construction in `color.ts`, and source-link encoding in `url.ts`; `index.ts` composes them for logging.
- Browser formatting branches coexist with unconditional Node imports. Do not claim browser-bundle compatibility based only on `typeof window` checks.
