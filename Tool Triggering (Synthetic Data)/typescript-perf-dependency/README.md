# typescript-perf-dependency

Detects performance-sensitive dependencies in the TypeScript project.

This tool analyzes the import graph to identify dependencies known to impact bundle size, startup time, or runtime performance, and flags when they appear on hot paths.

## Metrics

- Performance-sensitive dependency count
- Hot-path dependency flags
