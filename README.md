# Multi_Language_Corpus_Tool_Triggering — `CSharp_TS_JS`

Combined corpus branch containing three independent language stacks:

| Path | Source repository | Source branch |
|------|-------------------|---------------|
| [`apps/csharp/`](apps/csharp/) | [Benny-Testable/pure-csharp](https://github.com/Benny-Testable/pure-csharp) | `CS_VNET8_SDKMSBUILD_CPM_MICRO_130_METRICS` |
| [`apps/javascript/`](apps/javascript/) | [Benny-Testable/JS_corpus_tool_triggering](https://github.com/Benny-Testable/JS_corpus_tool_triggering) | `JS_V20_VITE_NPM_MONO` |
| [`apps/typescript/`](apps/typescript/) | [Nandhini-Testable/TS_tooltriggering_fix](https://github.com/Nandhini-Testable/TS_tooltriggering_fix) | `TS_V22_ESBUILD_BUN_MICRO` |

Each app directory retains its original layout, tool-triggering trees, configs, and tests. Build and test from the corresponding `apps/<language>/` directory (see each app `README.md`).

Root `dataset.json` holds combined metadata; per-language `dataset.json` files remain under each app.