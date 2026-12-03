# ts-all-defs-uses

Data-flow coverage: all-definitions / all-uses analysis over the TypeScript AST.

This tool is a bundled worker script (`ts_all_defs_uses.mjs`) shipped inside the platform's `WHITEBOX_TOOLS_ROOT`, not an npm package. It reads the TypeScript source, instruments definition–use pairs, and cross-references them with nyc statement-hit data.

## Metrics

- Definition–use pair coverage
- Uncovered def–use paths
