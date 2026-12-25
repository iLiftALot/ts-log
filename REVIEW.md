# Review criteria

## Critical areas

- Flag unintended changes to the package entrypoint, helper exports, or emitted declaration contracts. Inspect preservation of numeric brands, bounded unions, and `FileURL` literal/coordinate relationships; successful compilation alone does not prove equally precise consumer types.
- Scrutinize changes to logger initialization and output semantics: import-time dotenv loading, construction-time `NODE_ENV` capture, suppression of all levels in production, instance-local inspection options, and stdout/stderr selection. Require an explicit rationale for behavioral changes.
- For terminal output changes, assess prefix and message formatting together, including color overrides, TTY detection, and OSC 8 eligibility. A test name suggesting hyperlinks default off is insufficient evidence: the constructor defaults `hyperlinks` to true and emission is gated separately.
- For caller/link changes, inspect mapped stack depth, graceful handling of missing or virtual sources, canonical file-URL encoding, and separation of source coordinates from `href`. Check paths containing colons and malformed coordinates when these boundaries change.
- For date changes, assess instant preservation in `America/New_York`, immutable calendar arithmetic, DST gap/fold and overflow handling, fractional precision, and historical second-offset serialization. Replacing these operations with native `Date` arithmetic requires evidence that the intended semantics survive.
- For release changes, check agreement between package and workflow registry settings, release-created gating, checkout of the release tag, version/manifest relationships, install-time build, and package contents. Flag a destination chosen implicitly from contradictory configuration or publication from a different revision.

## Testing

- Require evidence appropriate to the changed contract: runtime regressions for behavior and compile-time assertions for type precision. The existing type assertions cover integer helpers, so a passing suite alone does not establish `FileURL` factory or logger-option type compatibility.
- Source tests do not validate the published artifact. Entrypoint, module-format, build, or packaging changes need emitting-build and package-content evidence; local Node success does not establish compatibility with the workflow's Node 24 runtime.

## Ignore

- Do not raise style-only findings already covered by the formatter. Review generated-output problems at their source/configuration owner, and keep unrelated pre-existing formatting differences out of the requested change.
