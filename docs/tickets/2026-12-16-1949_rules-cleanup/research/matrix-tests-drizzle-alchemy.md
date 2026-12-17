# Matrix: tests, Drizzle, Alchemy rules (rules-cleanup L1, phase 2)

Slice: every `###` block of `.claude/rules/effect/{tests,test-writing,test-doubles,test-fixtures,test-support}.md`,
`.claude/rules/drizzle/*.md` and `.claude/rules/alchemy/alchemy.md`, plus alchemy's "Where to look"
table: 55 units, 697 lines (`wc -l`). Tree at `docs/rules-cleanup` (HEAD `0baa8dbf9a`).

Axes: **worth** A bug / lost data / security / irreversible, B structure, C reading and
consistency, D taste. **text** `good` or its defect. **code** shows / mixed / contradicts /
no-code / not-in-code. **record** from `history.md` and `hist/cites-dedup.json` (finding
records naming the file or the `### id`; "file" = cited by file name only).

Worth for tests: A where breaking the line yields a test that passes on a bug or fails by chance;
B where it fixes which seam or double a test takes (costly to redo across files); C style.

Totals: keep 19, sharpen 13, pointer 15, merge 5, delete 2, owner 1. Estimated length if every
verdict applied: about 560 lines (pointers ≈ 2 lines each, merges and deletes gone, sharpen ≈ −3).

## effect/tests.md (80 lines; file record: 6 fixed, 3 Later)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| test-our-code | B | good | not-in-code | none by id | keep | Memory `no-compile-time-tests` restates its `@ts-expect-error` clause (tests.md:25-26): the memory merges here, not the reverse. |
| rule-once-at-its-lowest-seam | B | good | mixed: 3 Later lines name breaks (llm-usage.service.test.ts:50,73; refresh test) | 3 fixed, 3 Later (most cited id) | keep | The one rule reviews cite most; code still breaks it in usage tests (roadmap.md Later). |
| bug-fix-lands-with-its-failing-test | A | good | not-in-code (procedure) | ddd 715e180e45 fixed its e2e clause | keep | Loads only on test paths, while a fix is planned in source (`paths:` tests.md:2-6). |
| never-assert-the-undefined | A | good | not-in-code | none | keep | Code defines its tiebreak where order matters (chat.repository.ts:24 "newest first, then the greater id"). |
| no-retry-of-a-failing-test | A | good | shows: `flakyTest` 0, `retry:` in vitest config 0 | none | keep | Forbids an alternative the code cannot show; its Purpose link to roadmap is history, trim it. |
| e2e-proves-a-backend-or-a-flow | B | several-requirements | shows | ddd fix widened it to queues | sharpen | Keep what an e2e proves; move the atomicity and race recipes to testing.md, naming apps/e2e/api/chat.e2e.ts as exemplar. |
| app-layer-ends-in-fresh | A | bad-example: `<App>Test.pipe(Layer.fresh, Layer.provideMerge(<Client>Test))` exists nowhere | shows 1/1: apps/e2e/testing/stand.test-layer.ts:62, its TSDoc :33-36 says why | 1 fixed (alchemy-move L4.9 rewrote it) | pointer | The stand's TSDoc already says "Fresh, so the apps share no layer with the test but the database's client and the SDK's". |

## effect/test-writing.md (80 lines; file record: 2 fixed)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| test-file-reads-top-down | C | several-requirements (file order, body, named values, hooks) | shows: `beforeEach` 0, `afterEach` 2 (both undo `stubGlobal`, its Applicability); describe per method 66/70 (code-sweep #104 real) | none by id | sharpen | Keep given/when/then and named values; the hook ban is shown by code (0 hooks), one pointer line. |
| effect-vitest | C | good | shows 99/99 files import `@effect/vitest`; `Effect.flip` 66 | none | pointer | application/core/chat/__tests__/domain/run/run-policy.test.ts:1,25. Biome does not force it (see Disagreements). |
| test-returns-its-effect | C | good | shows: `Effect.runSync`/`runPromise`/`Effect.scoped` 0 in tests | none | pointer | The library says it: repos/effect/packages/vitest/README.md:313 "Do not wrap the test body in `Effect.scoped`". |
| failure-compared-whole | B | bad-example: "fields (`Struct.pick`)" returned `{}` for `LlmError.message` (roadmap.md:881) | mixed: split by class holds (code-sweep #98 real=false), but `_tag` strings 3 (chat-assistant.llm.test.ts:224, create-worktree.command.test.ts:190, remove-worktree.command.test.ts:128) | 3 fixed | sharpen | Fix: a `Data.TaggedError` by `instanceOf` plus `strictEqual` on each field read; never `_tag` strings; drop `Struct.pick` for getters. |
| cases-run-with-it-each | C | good | shows: `.each` 78, `for` around `it` 0 | none | pointer | application/core/chat/__tests__/domain/run/run-policy.test.ts:44-48. |
| property-test-is-it-effect-prop | C | good | shows 4/4 (`it.effect.prop` 3, `it.prop` 1) | none | delete | The library refuses the mismatch at run time (vitest README:81-82, src/index.ts:163), and `make check` runs `test` (Makefile:127,174). |
| log-test-asserts-the-level | C | good | shows: `recordLogs` in 10 test files, level with message; local `levels` vs inline split (code-sweep #57 real) | none | pointer | apps/queues/__tests__/chat/reply-to-message.handler.test.ts:47-55. |
| config-from-config-provider | B | good | shows: `ConfigProvider.fromUnknown` 7, no `.env` read in tests | none | pointer | kernel/config/__tests__/config.test.ts:10-17. |

## effect/test-doubles.md (69 lines; file record: 10 fixed, 1 Later, 0 rejected)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| double-chosen-by-first-yes | B | good (ordered list, as claude-md.md allows) | mixed: `Ref` 38/20 files vs pushed array ~19/9 files (code-sweep #96 real=true; #10, #20, #55 real) | 6 fixed, 1 Later by id | keep | The rule decides the mixed code (`Ref`); the push sites are to fix, not the rule. decisions.md C8 (recorders as functions) is settled by naming-groups' Applicability. |
| unit-test-over-mocked-repositories | B | several-requirements (handler, service, use case, defaults, assertions) | shows: `layerNoDeps` over `Layer.mock` in 17 files; application/core/chat/__tests__/testing/chat.test-layer.ts:56-90 | 2 fixed | sharpen | Keep "asserts the row, set and where a write was handed, never a read back"; point at chat.test-layer.ts:56; drop the use-case sentence (no use case exists). |
| mock-a-leaf-only | B | several-requirements (its database sentence is double-chosen item 5) | shows: identity.test-layer.ts:11 mocks `UserStore`, the owner's case | 1 fixed (c611e6515c, on the owner's "A") | sharpen | Cut the database sentence (item 5 holds it); keep "a leaf, or a service another module's entry exports". |
| global-stub-only-where-no-seam-reads | A | good | shows 4/4 stubs, all web (`location`, Vite env) | none | keep | The why (concurrent cases leak a global) is not in code. Undo split afterEach vs `Effect.ensuring` (code-sweep #65 real) is minor. |

## effect/test-fixtures.md (32 lines; never cited by any review record)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| fixture-builds-the-model | C | good | shows: 166/166 UUID literals one v7 prefix, `<Model>Id.make` in fixtures | none | pointer | application/core/chat/__tests__/testing/chat.test-fixture.ts:21-34. |
| fixture-variant-is-a-spread | C | several-requirements (spread; where a shared variant lives) | mixed: spreads common, but `user` ×3, `sonnet` ×3, `runMoves` ×2 restated (code-sweep #109, #14 real=true) | none | sharpen | Make this the one home of "a variant two files share moves to the fixture file"; test-code-at-the-bar links here. |

## effect/test-support.md (53 lines; file record: 1 fixed, 1 Later)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| test-code-at-the-bar-of-app-code | C | several-requirements; vague ("clearly longer", "the minor assertion") | contradicts: 9 usage test files each hold a local `<x>Over` helper (code-sweep #97 real=true); runIn in 2 scripts tests | none | owner | Pulls against stops.md:22 Q5 "Does each test helper sit beside its one test?". See Owner decisions 1. |
| services-read-from-the-context | C | good | shows: every service test `yield*`s, 0 callback runners | 1 fixed (ddd 675021359d, text) | pointer | application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:140. |
| test-owns-its-resources | A | no-boundary | mixed: 17 e2e files provide per case; 3 `layer(…)` blocks share a resource, only apps/e2e/api/chat.e2e.ts:40 opts out (code-sweep #100 real=false) | none | sharpen | Add the bucket case: kernel/data/__e2e__/file/file.repository.e2e.ts:22-26 shares one bucket, each case writing its own key, concurrently. |
| test-clock-stands-at-zero | A | several-requirements; first sentence is the library default (vitest README:173) | shows: `TestClock.adjust` in 5 files, all delay tests, none in a `layer(…)` block; `epoch` packages/testing/clock.test-fixture.ts:4 | 1 Later (clock moved in every case) | sharpen | Cut "stands at 0" (library and the `epoch` TSDoc say it); keep `it.live` asserting relations and "move only for a delay". |
| new-id-asserted-by-its-form | C | good | shows: `isUuidV7` 12 in 6 files; `BunCrypto.layer` 1 test site (identity.test-layer.ts:11) | none | pointer | application/core/chat/__tests__/services/chat/chat-store.service.test.ts:83. |

## drizzle/entities.md (40 lines; file record: 1 fixed)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| entity-file-statics | B | stale: Purpose says drizzle-kit reads the entity file; it reads only `kernel/data/*/*.table.ts` (kernel/data/drizzle.config.ts:9) | shows: `<Name>Statement` 4/4, `FileObject` (file.entity.ts:28), `EntityOrder`, module-level `withNewestRun` (chat.repository.ts:15) | 1 fixed (4823301d3f) | pointer | application/core/chat/data/run.entity.ts:19-34 and chat.repository.ts:15; drop the stale Purpose and the table sentence. |
| table-holds-what-two-writers-could-break | A | no-boundary: a count per owner fits no constraint (writes-and-sends.md › no-lock-in-the-process) | shows: partial unique index run.table.ts:81, composite FKs :70-80, 16 named checks | owner overrode an agent following it (spend-limits-1, slots "a bad logic"); spend-limits-13 amended | sharpen | Add: "a count per owner: none; it checks first and accepts the overshoot", linking writes-and-sends. |
| implied-value-is-a-stored-column | B | good | shows its Applicability (`ChatState.build` over the nested newest Run) | none | keep | decisions.md › State from the newest Run is its why; the decisions inventory merges that entry here. |

## drizzle/model-rules.md (39 lines; file record: 1 fixed, 1 Later)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| rules-in-groups-beside-the-model | B | several-requirements (one sentence: four kinds, spans, statics, imports) | mostly shows: Policy 6, State 5, Move 1; kinds outside its list: `ChatContextTokenizer`, `LlmUsagePricing`, `LlmUsageCost` | 1 Later (`LlmUsageCost.estimate`) | sharpen | Cut to "statics of `<Model><Kind>` in `<model>-<kind>.ts`, the model imports none"; kinds by exemplar run-policy.ts:7, run-move.ts:40. |
| rule-typed-over-its-fields | B | good | shows: `Pick<` 17 + `<Model>Fields` 5, class-typed params 0 in domain groups | 1 fixed (276ab26a73) | pointer | application/core/chat/domain/run/run-policy.ts:9-11, run-move.ts:41. |

## drizzle/models.md (62 lines; file record: 5 fixed, 1 Later)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| model-class-with-variants | B | good | shows: `Model.Class` for stored records, `Schema.Class` for unstored (7 each) | api aa9da064d0 fixed text | pointer | application/core/chat/domain/chat/chat.model.ts:45-61 replaces the 13-line `Order` fence. |
| unstable-model-api-checked-at-upgrade | C | good | not-in-code | none | delete | effect/core.md › api-checked-against-the-vendored-source binds every API always; `@stability unstable` is in Model.ts:12. |
| id-and-times-by-variant | A | several-requirements (defaults shown by code; one gotcha) | shows: `UuidV7Insert` 6/6, `DateTimeInsertFromDate` 6/6 | none | sharpen | Keep only "a new record's createdAt and updatedAt may differ; no rule compares them"; point at chat.model.ts:46,54-55. |
| field-written-once | A | good | mixed: llm-usage.model.ts:25-46 insert-only fields lack `FieldExcept` | 1 Later (roadmap) | keep | The rule says "whether or not updated today"; the Later line fixes the code, not the rule. |
| record-of-another-table | B | good | shows 3/3 `Model.FieldOnly(['select'])`, defaulted | none | pointer | application/core/chat/domain/chat/chat.model.ts:56-60. |

## drizzle/repositories.md (80 lines; file record: 2 fixed)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| drizzle-questions-go-to-its-skill | B | good | not-in-code | Drizzle skill vs Makefile (history B) is what its Applicability settles | keep | The fuller of two homes: core.md's Drizzle half should link here. Skill path exists; drizzle 1.0.0-rc.6 = catalog. |
| one-method-per-verb | B | good | shows: verbs select/insert/update/delete/count/aggregate; one second-table verb `insertCredential` (user.repository.ts:18) | 1 fixed (448aa1a729); owner's `{ orderBy }` (history C1) | keep | Forbids a method per question, which code cannot show; the fence's `+ { orderBy }` comment is the owner's word. |
| bucket-derived-value-and-payload | C | good | shows 1/1: kernel/data/file/file.repository.ts:47-56, no app wires it | none | pointer | `url` filled by reads, `download` returns `DownloadedFileEntity` (file.entity.ts:15). |
| write-returns-void | A | good | shows 4/4 guarded writes `filterOrFail` + `asVoid`; TSDoc "dies when it writes nothing" (chat.repository.ts:21) | none | pointer | application/core/chat/data/chat.repository.ts:40-49; the measure case is file.repository.ts:47. |
| write-is-one-statement | B | good | shows: 0 transactions in repositories; one way in packages/db/db-transaction.ts:15 | 1 fixed (identity a0cab94636: "written three times") | merge -> .claude/rules/design/writes-and-sends.md#writes-in-one-transaction | Same fact, same decision link. |
| one-shape-per-entity | B | good | shows: `EntityWith*` 0 | none | keep | Forbids the second type a newcomer would add; the entity-schema split (code-sweep #38 real) is another question. |
| filter-in-the-where | B | good | shows: 0 `Arr.filter` after a read in services; `onDelete: 'cascade'` 2 | none | keep | Forbids an alternative; short. |

## drizzle/row-codec.md (44 lines; no record)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| rows-through-row-codec | B | bad-example: `yield* orders.selectOne(…).pipe(Effect.flatMap(…))` breaks style.md › generator-stays-flat | shows: 18 `RowCodec` sites; 9/9 decodes are `Effect.fn` arguments; example's form 0 | none | sharpen | Replace the example by application/core/chat/services/chat/chat-store.service.ts:58-65. |
| update-passes-changed-fields | A | good | shows: chat-store.service.ts:72 (id and fields); run-store.service.ts:68 (its Applicability) | none | keep | A lost update is silent; the why (a rival's column) is not in code. |

## drizzle/where.md (51 lines; file record: 1 fixed)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| repository-where-is-drizzles-filter | B | good | mixed: `Keyed` 7 vs `SetRequired` 2 (code-sweep #39 real=true, llm-price.entity.ts:12) | none | keep | The rule decides the mixed code; llm-price.entity.ts:12-14 is the break. |
| service-where-is-model-values | B | good | shows: `WhereValue` used; sweep #7, #8 real=false | 1 fixed | keep | database.md:172-180 restates it near word for word; the doc's copy should link here. |
| where-encoded-once | A | bad-example: `+ …(query.status === undefined ? {} : …)` fails `make lint` (.misc/lint/biome-effect.grit:94-98) | shows: `Where.encode(` 14, 0 operators in services | 1 fixed (f3fb202d79) | sharpen | Replace by `...UndefinedOr.map(query.status, (status) => ({ status }))`, the form kernel/data/data-where.ts:47 uses. |

## alchemy/alchemy.md (67 lines; file record: 1 rejected)

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| vendored-source-first | B | good | not-in-code | none | keep | repos/alchemy is 2.0.0-beta.88 = catalog (package.json:53-59). core.md:24-25 sends "other packages" to node_modules: one line should yield. |
| Where to look (table) | B | good | not-in-code | none | keep | A lookup; all paths exist per the first inventory; absorbs the next three units. |
| source-outranks-guide | C | good | not-in-code | 1 rejected (alchemy-move: `path:line` quoting) | merge -> alchemy.md#vendored-source-first | "never the website" already ranks source over guide. |
| nearest-example-first | C | good | not-in-code | none | merge -> alchemy.md (Where to look, row "a whole program that works") | A reading order the table row implies. |
| emulator-read-at-its-tag | C | good | not-in-code; pin repos/alchemy/packages/aws/src/Local/Floci.ts:49 | none | merge -> alchemy.md (Where to look, a row for floci) | One table row: "floci's behaviour → `alchemy-run/floci` at the tag in `Local/Floci.ts`". |
| lambda-init-acquires-nothing-disposable | A | good | not-in-code; followed by kernel/data/database.client.ts:52-56 (pool per invocation) | none | keep | Matches repos/alchemy/AGENTS.md:712. Its `paths: runtime/**` misses kernel/data and packages/aws, where Alchemy is imported. |
| bump-in-three-moves | C | good | not-in-code | none | merge -> docs/knowledge/tooling.md#upgrade-versions | tooling.md:558 has the catalog and `make vendor-alchemy`; add only the CHANGELOG read there. |

## Owner decisions

### 1. A test helper one file uses

- **Side A**, `.claude/rules/effect/test-support.md:18-20`: "A helper earns its place only when
  several tests of the module, not of one file, get clearly longer without it; one two files share
  lives in the area's testing folder".
- **Side B**, `.claude/skills/lab/stops.md:22` (question 5): "Does each test helper sit beside its
  one test?"
- **What the code does:** nine usage test files each hold a local builder `<x>Over`
  (e.g. `application/supporting/usage/__tests__/services/llm-usage/llm-usage-store.service.test.ts:17`),
  while chat's tests share `layerChatTest` (`application/core/chat/__tests__/testing/chat.test-layer.ts:63`);
  code-sweep #97, verified real. `scripts/__tests__/stage/start-app.command.test.ts:23` keeps a
  `runIn` helper local too.
- **Record:** none settles it (history.md names no finding on this id).
- **Recommendation:** a helper one file uses stays in that file; it moves to the area's testing
  folder when a second file needs it, as `double-chosen-by-first-yes` item 3 already says for a
  recorder. Cut "clearly longer" and "drops the minor assertion" (no reviewer can answer them
  yes/no).
- **Question:** Do we let a one-file helper stay beside its test, moving it to the testing folder
  at the second file, and cut the two vague clauses?

### 2. Which comparator a test uses for a model

- **Side A**, `.claude/rules/effect/test-writing.md:49`: "Never `Equal.equals` (`assertEquals`) on
  errors, nor `assert.deepStrictEqual`" (errors only; no line names the comparator for a model).
- **Side B**, `.claude/rules/effect/errors-and-logs.md:41`: a nothing-changed check "compares
  models with `Equal.equals`, and errors as tests do".
- **What the code does:** `assertEquals` 46 calls in 12 files, `assert.deepStrictEqual` ~313 in
  ~74 files; the same value is compared both ways in one file,
  `application/core/chat/__tests__/services/facade/chat-replier.service.test.ts:361` vs `:443`
  (code-sweep #99 and #23, verified real).
- **Record:** none.
- **Recommendation:** `assert.deepStrictEqual` for models and plain data (the 87% form), one line
  in `test-writing.md`; `assertEquals` only where a value's `Equal` is its point.
- **Question:** Do we name `assert.deepStrictEqual` as the one comparator for models in tests?

## Disagreements with the first inventory (libraries.md)

- effect-vitest: delete → **pointer**. Its evidence "Biome restricts module tests to it
  (biome.base.json:275-278)" is wider than the file: that pattern limits `@effect/**` imports in a
  domain's tests and leaves plain `vitest` open (`.misc/lint/biome.base.json:268-276`). The code
  alone shows it (99/99).
- app-layer-ends-in-fresh: rewrite → **pointer**. Its one site,
  `apps/e2e/testing/stand.test-layer.ts:36-81`, carries the why in its TSDoc.
- test-returns-its-effect, cases-run-with-it-each, log-test-asserts-the-level,
  config-from-config-provider, fixture-builds-the-model, services-read-from-the-context,
  new-id-asserted-by-its-form: keep → **pointer** (the code shows each with 0 breaks counted).
- mock-a-leaf-only: merge → **sharpen**. Only its database sentence repeats item 5; "a service
  another module's entry exports" is said nowhere else (added on the owner's word, c611e6515c).
- id-and-times-by-variant: merge → row-codec → **sharpen**. The defaults are shown by code; its
  one line no code shows is the gotcha "no rule compares the two times".
- entity-file-statics: keep → **pointer**, and its Purpose is stale: drizzle-kit reads
  `kernel/data/*/*.table.ts` alone (`kernel/data/drizzle.config.ts:9`), not an entity file.
- drizzle-questions-go-to-its-skill: merge -> core.md → **keep**, and core's Drizzle half links
  here: this block carries the Applicability that settles the Drizzle-skill vs Makefile pull
  (history.md § 3 B).
- table-holds-what-two-writers-could-break: keep → **sharpen** (no boundary for a count per
  owner; the owner overrode an agent that followed it, spend-limits-1).
- test-owns-its-resources: keep → **sharpen** (a shared bucket isolated by keys is a third case it
  does not name).
- failure-compared-whole: keep → **sharpen** (roadmap.md:881 records its `Struct.pick` advice
  returning `{}`).
- emulator-read-at-its-tag: keep → **merge** into the table as one row.
- write-returns-void, rule-typed-over-its-fields, record-of-another-table,
  bucket-derived-value-and-payload, model-class-with-variants: keep → **pointer**.
- Conflicts of the other inventories touching this slice: design.md 13 (stops Q5 vs
  test-code-at-the-bar) → Owner decision 1; decisions.md C8 (recorders as functions) is settled by
  naming-groups' Applicability, so `double-chosen-by-first-yes` stays keep; toolkit and
  roadmap-memory conflicts touch no unit here.

## Checked

- `wc -l` and `grep -c '^### '` over the 12 files (697 lines, 54 blocks).
- `git grep -nE '(beforeEach|afterEach)\(' -- . ':!repos'` → 2 (web, both `afterEach`).
- `git grep -nE 'it\.(effect\.)?prop|\.prop\('` → 4; `flakyTest`/`retry:` in tests → 0;
  `Effect.(runSync|runPromise|scoped)` in test files → 0 outside `repos/`.
- `git grep -nE 'Layer\.fresh'` → 1 (stand.test-layer.ts:62), read :30-81.
- Vitest README lines 81-82, 101, 173, 313; `src/internal.ts:488-498` (`Schedule.recurs(10)`);
  `repos/effect/migration/layer-memoization.md:79-91`.
- Failure assertions: `assertSchemaEquals(` 59/24 files, `assert.instanceOf(` 41/22,
  `Struct.pick(error` 3, `._tag` strings 3, `strictEqual(error, <fixture>)` 4.
- `it.(effect.)?each(` 78; `for (` around `it` 0; `recordLogs(` 10 files; `ConfigProvider.fromUnknown` 7.
- `vi.stub(Global|Env)` 4; `TestClock.(adjust|setTime)` 9 sites in 5 files; `layer(` blocks in
  tests 2 + 3 e2e; `concurrent: false` 1; `isUuidV7` 12/6; `BunCrypto.layer` 2.
- Read file.repository.e2e.ts:18-30, s3.client.e2e.ts:36-46, bucket.test-util.ts, chat.test-layer.ts:40-90,
  reply-to-message.handler.test.ts:45-56.
- `.misc/lint/biome.base.json:265-285`; `.misc/lint/biome-effect.grit:90-100`; Makefile targets
  `check`, `test`, `test-unit`, `vendor-alchemy`.
- Entities: `class \w+Statement`, `setColumns`, `FileObject`, `EntityOrder`, `pgEnum(`, constraints
  in `kernel/data/**/*.table.ts`; `kernel/data/drizzle.config.ts`.
- Domain groups: `^export class` in domain and scripts; `Pick<` 17, `: \w+Fields` 5, class-typed
  params 0 (bash over the domain files); read run-policy.ts, run-move.ts.
- Models: `extends (Model|Schema).Class<` and `Model.(FieldExcept|Sensitive|FieldOnly|UuidV7Insert|DateTime…)`.
- Repositories: method signatures of the 7 repositories; chat.repository.ts:15-60;
  `.transaction(`/`withTransaction` → db-transaction.ts:15 only; `EntityWith` 0; `onDelete: 'cascade'` 2.
- Stores: `RowCodec.(decode|make…)` 18; decode sites 9, all `Effect.fn` arguments; chat-store.service.ts:55-65;
  `makeUpdate(` 3 sites; `Where.encode(` 14; `UndefinedOr.map` data-where.ts:47-48.
- Drizzle: `repos/drizzle/drizzle-kit/skills/drizzle/` listing; drizzle-orm 1.0.0-rc.6 = `package.json:50-51`.
- Alchemy: `repos/alchemy/packages/alchemy/package.json` 2.0.0-beta.88 = `package.json:53-59`;
  `Floci.ts:49`; `AGENTS.md:712-718`; `kernel/data/database.client.ts:40-70`; `tooling.md:551-563`;
  imports of `alchemy` in kernel and packages (3 files).
- History: `hist/cites-dedup.json` filtered by the 12 file names and 54 ids (script output above);
  `corpusB.json` cases spend-limits-1, -5, -10, -13; `roadmap.md:870-885`.
- Conflicts sections of design.md, toolkit.md, decisions.md, roadmap-memory.md.

## Unverified

- "`Equal.equals` on errors fails at random under Bun" (test-writing.md:52): not probed.
- Whether `AskedMessage` (a `Model.Class`) is stored: not read.
- The 26 alchemy paths: taken from the first inventory's `test -e`, not rerun.
- The ~19 pushed-array mock sites and 313 `deepStrictEqual`: from code-tests.md and code-sweep, recounted only in part.
