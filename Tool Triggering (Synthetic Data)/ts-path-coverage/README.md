# ts-path-coverage

Control-flow path coverage for TypeScript.

This tool is a bundled worker script shipped inside the platform's `WHITEBOX_TOOLS_ROOT`, not an npm package. It builds a control-flow graph from the TypeScript AST and cross-references executed paths with nyc branch-hit data.

## Metrics

- Path coverage percentage
- Uncovered paths
