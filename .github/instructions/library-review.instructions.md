---
applyTo: "src/**/*.ts"
excludeAgent: "cloud-agent"
---

# Library review focus

Apply [REVIEW.md](../../REVIEW.md), especially its critical-area rules, with [src/AGENTS.md](../../src/AGENTS.md) as implementation context.

- Check package-root exports separately from helper exports and assess emitted declaration compatibility, including numeric brands, bounded unions, and `FileURL` generic relationships.
- For logger edits, assess import-time initialization, construction-time production detection, all-level suppression, instance-local inspection, and stdout/stderr routing. Check ANSI/color overrides, TTY detection, and hyperlink eligibility together; distinguish the option default from actual emission.
- For caller and source-link edits, check wrapper depth, source-map handling, optional metadata fallback, canonical encoding, and separation of coordinates from file `href`. Consider colon-containing paths and invalid coordinates.
- For date edits, check instant preservation in `America/New_York`, immutable calendar arithmetic, DST/overflow rejection, fractional precision, and historical second-offset serialization.
- Require runtime or compile-time evidence appropriate to the changed contract. The existing integer type assertions do not establish type compatibility for every exported API.
