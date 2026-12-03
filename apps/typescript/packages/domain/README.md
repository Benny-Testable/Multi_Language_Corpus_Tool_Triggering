# `@orderkit/domain` (TypeScript)

## Why this package exists

Senior review asked whether the TypeScript domain is an accidental duplicate of Python business logic.

**It is intentional, but its role changed when the monorepo gained Python↔TypeScript service integration.**

| Layer | Location | Role |
|-------|----------|------|
| **Runtime business logic** | `apps/python/packages/domain` (orderlab) | Authoritative pricing, tax, and validation used by Python microservices and HTTP adapters. |
| **TypeScript microservices** | `apps/typescript/services/*` | Gateway/orchestration only; they call Python via `@orderkit/clients`. |
| **`@orderkit/domain` (this package)** | `apps/typescript/packages/domain` | TypeScript corpus surface: unit/property tests, analysis fixtures (SAST/taint/dead code), and tool-triggering targets. Not used by deployable TS services after the REST integration. |

The Python domain is held **byte-identical across Python branch families** (historically 3.6+ syntax). The TypeScript domain parallels the same scenarios in TypeScript idioms (camelCase fields, `partner` channel, `bronze` tier, etc.) so Node-based tools have native source to analyze.

**Do not delete this package** to “dedupe” Python—it is the TypeScript evaluation corpus, separate from production service wiring.

**Do not extend this package** for new product features; add behavior in Python and expose it through the existing HTTP adapters and `@orderkit/clients`.