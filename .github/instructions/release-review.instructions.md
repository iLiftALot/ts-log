---
applyTo: ".github/workflows/**,package.json,package-lock.json,tsconfig.json,release-please-config.json,.release-please-manifest.json,CHANGELOG.md"
excludeAgent: "cloud-agent"
---

# Release and package review focus

Apply the release and artifact criteria in [REVIEW.md](../../REVIEW.md), with [.github/AGENTS.md](../AGENTS.md) and root [AGENTS.md](../../AGENTS.md) as operating context.

- Check agreement between package and workflow registry settings. Flag implicit destination choices when configuration is contradictory.
- Check release-created gating, checkout of the release tag, and version/manifest relationships. Publication must use the release revision.
- Account for the `prepare` build during installation and preserve the test/package-preview sequence ahead of publication.
- Entrypoint, module-format, build, or packaging changes need emitting-build and package-content evidence. Source tests alone do not establish artifact compatibility, and success on another local Node version does not establish the workflow's Node 24 compatibility.
