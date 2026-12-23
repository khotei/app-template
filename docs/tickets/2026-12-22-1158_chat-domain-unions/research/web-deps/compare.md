# Three ways to stop the web page reaching `packages/schema`: the comparison

The compare agent's text, as returned (workflow `web-deps-fix-options`, 7 agents `opus high`,
1,033,286 tokens). The drafts are `A.diff`, `B.diff`, `C.diff` beside this file.

**Recommendation: take A alone, which is the owner's own idea. Rule out B. Keep C as a separate later cleanup.**

I read the three diffs and trial-merged A with C into scratch. I reran no tests: run results below come from the reports and their checks.

| | A: `WebEnv` at `packages/ui/config` | B: `sed` on the generated client | C: `encode` moved to `config/writer` |
|---|---|---|---|
| Removes | The cause: the page reaches neither `packages/config`, `packages/schema` nor `effect/schema` | Only the clash: the page still reaches all three | Most of the cause: `packages/schema` and `effect/schema` gone, `packages/config` still reached |
| Size | 11 tracked files (+20/-35), 2 new; one is a move | 3 files (+10/-10) | 14 tracked files (+21/-124), 2 new; mostly moved code |
| Cost | One new entry, three importers | The workaround marker moves to the `Makefile`; the `sed` silently does nothing if the generator rewords that line | New name `ConfigCodec`, five call sites, a duplicated test fixture |
| Rules | Bends `.claude/CLAUDE.md:14-15`: `/config` is not a listed entry | Bends `minimal-inside-each-unit` ("cause removed rather than moved"); `L2.83` already turned it down | No strict break; `/writer` now also serves callers that write no file |
| Leaves | Lint lets page code import `ui/config` | `packages/ui/index.ts:3`, the cause | `WebEnv` in the page's entry |

All three drop the workaround import and pass the oracle cold, 5 of 5. None changes the production client chunk. Today's tree is green too, so this is a structural fix, not an urgent one.

**A and C together**
- They are compatible, but A alone already clears the page. C would then only stop settings readers, `vite.config.ts` among them, from loading `packages/schema`.
- They share four files. The only text conflict is the import block of `runtime/apps/web.app.ts`. It resolves to `ConfigCodec` from `config/writer`, `apiRoute` from `ui` and `WebEnv` from `ui/config`.
- Two doc comments would become false: `WebEnv`'s ("would bring … `packages/schema`") and `ConfigCodec`'s ("a page in the browser among them").
- Nobody has run the combination.

**What none of them fixes**
- vitejs/vite#23757 stays open.
- Under A or C, a run-time `effect/schema` import that the page reaches crashes a cold dev server again. The oracle catches it (seen red), and CI runs it in `make test-unit`.
- Lint refuses `packages/schema` in web code. An application model should not resolve there, because `apps/web/package.json` declares only `packages` (read, not run).
- The oracle is enough for the crash, not for the boundary. Once Vite is fixed or the client's import changes, `WebEnv` could return to the index with every check green. I would accept that: the cost is then only extra development modules.

**To land with A**
- Add `/config` to `.claude/CLAUDE.md:14-15`.
- Close the Later item in the ticket's `lab.md` (about lines 1017-1023).
- Correct `docs/knowledge/architecture.md:652-654` and the `buildWebMemo` item in `docs/knowledge/roadmap.md`.
- Optionally, say in `apps/CLAUDE.md` that only `vite.config.ts` takes `ui/config`.

**Confidence:** high that A removes the cause and that B should be ruled out; moderate on deferring C, which is a matter of taste. Unverified for all three: CI, `make check`, e2e, a deploy, a real browser.

**Question for the owner**

> Включаю в L3 вариант A: `WebEnv` переезжает в отдельную точку входа `@app-template/packages/ui/config`, обходной импорт в `schema-field.ts` убираю, а в список точек входа в корневом `CLAUDE.md` добавляю `/config`? Страница перестанет загружать `packages/config` и `packages/schema`; сама ошибка Vite остаётся, её повторное появление ловит тест.

## Vite's settings, as option B's builder tried them

Not in the comparison above; from the report of option B's builder, run against the reverted
`schema-field.ts`, not rerun by its checker. `resolve.alias` of `effect/schema` to its file,
`resolve.dedupe: ['effect']`, `optimizeDeps.include` of one or both ids and
`rolldownOptions.output.entryFileNames` all still throw: the scan keys each dependency by the id
as written, and Vite sets `entryFileNames` after the user's options. `optimizeDeps.exclude:
['effect/schema']` clears the clash and serves a second, raw copy of effect: 156 more files and
14.1 MB as served in dev, 197 URLs against 43 with option B's form; `exclude: ['effect/Schema']`
the same, 147 files and 13.7 MB.
