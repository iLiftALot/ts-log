# Formatter wrapper editing

- `fmt.sh` anchors execution to the repository root, even when invoked elsewhere. Default `fmt` mode writes files; `check` and file-path reporting modes do not.
- Preserve argument forwarding and the `output` alias to `output-file-paths`, alongside the supported `file-paths` mode, when adjusting dispatch.
- Preserve nonzero failure propagation and `check` handling of dprint's differences exit code `20`; do not turn formatting differences into a successful check.
- `fmt` parses dprint debug output with `rg --pcre2` and `awk`. Verify that parsing when changing dprint flags or output handling; color variables only affect presentation.
