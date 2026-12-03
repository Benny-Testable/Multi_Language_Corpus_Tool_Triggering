# ts-condition-probe

Static analysis of branch conditions in TypeScript source code.

This tool is a bundled worker script (`ts_condition_static.mjs`) shipped inside the platform's `WHITEBOX_TOOLS_ROOT`, not an npm package. It statically analyzes if/else, switch, and ternary conditions to identify untested branches.

## Metrics

- Condition coverage (static estimate)
- Unreachable branches
