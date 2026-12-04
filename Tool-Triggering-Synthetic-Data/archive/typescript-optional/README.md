# Archived TypeScript tool runners (not wired)

Twenty-two optional or redundant runners were moved here so the active corpus stays at **60 wired tasks** (29 Python + 31 TypeScript). Manifests use the `.archived` suffix (`trigger.yaml.archived`) so platform scanners skip them. They are not counted by `full_check.ts`, `tool_integration.ts --verify`, or `dataset.json` `toolsWired`.

Restore a tool by moving its folder back to `Tool-Triggering-Synthetic-Data/typescript/` and re-adding its entry to `TOOL_WIRING` in `tool_integration.ts`.