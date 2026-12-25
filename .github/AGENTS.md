# Release workflow editing

- Read `workflows/release.yml` together with root `package.json`, `release-please-config.json`, and `.release-please-manifest.json` before changing release behavior.
- Preserve the relationship between release-please outputs, the `release_created` publish gate, and checkout of the generated `tag_name`; publishing must use the release revision.
- Account for the `prepare` build during `npm ci` when changing install/build steps. Keep tests and package-content preview ahead of publication.
- Review trigger branch, concurrency, and job-specific permissions together when changing release sequencing. The workflow currently targets `master` and uses Node 24/npm 11.
