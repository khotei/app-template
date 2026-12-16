# Matrix: effect-core slice (12 files, 59 units, 754 lines)

Lab `rules-cleanup`, L1 phase 2. Slice: every `###` block of `.claude/rules/effect/{core,style,functions,composing,callbacks,schemas,services,layers,layers-clients,failures,error-classes,errors-and-logs}.md`.
Each unit read in the tree; first-phase claims (libraries.md, code-*.md, code-sweep.json, history.md) re-checked by `git grep` where a verdict rests on them.
Axes: worth A–D; text `good` or its defect; code `shows` / `mixed` / `contradicts` / `no-code` / `not-in-code`; record from history.md (F:R = fixed:rejected, file level, biased as history.md says).
"Source" counts below exclude `repos/`, `__tests__/`, `__e2e__/`, `apps/e2e/`.

## core.md

| unit | worth | text | code | record | verdict | note (≤25 words, with path:line) |
|---|---|---|---|---|---|---|
| api-checked-against-the-vendored-source | A | good | not-in-code | none; restated by CLAUDE.md, memory library-claims-at-their-source, models#unstable | keep | Home of the fact; every other copy (models.md#unstable-model-api-checked-at-upgrade, memory) should link here. |
| other-packages-checked-at-their-source | A | absolute-but-broken | not-in-code | none | sharpen | Says `node_modules` for "any other package"; alchemy.md:10-11 says `repos/alchemy`. Fix: every vendored package in `repos/<pkg>`, else `node_modules`. |
| module-named-for-the-value-or-the-purpose | C | vague | mixed | none | sharpen | Optic, Reducer, Combiner 0 uses; Equivalence via `Schema.toEquivalence` 1 (llm-price-policy.ts:7). Make the 12 mappings a lookup table; say when it binds. |
| native-code-to-the-module-it-misses | C | good | shows | none | merge -> effect/core.md#module-named-for-the-value-or-the-purpose | Same subject (use Effect's module); `.reduce(` 0, `for (const` 0, `JSON.stringify` in a log 0 (one byte count, llm.client.ts:103). |
| utility-types-from-types | C | absolute-but-broken | mixed | none | sharpen | Named Where aliases wrap (chat-replier.service.ts:18); inline params don't (chat-store.service.ts:34,68, run-move.ts:33), nor `satisfies Partial<Record>` (4). Scope to exported aliases. |
| shape-copies-its-precedents-mechanisms | B | good | not-in-code | stops.md Q2 restates it (design.md:196) | keep | A planning procedure the code cannot show; stops Q2 should link here instead of restating the five mechanisms. |

## style.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| parameters-positional-up-to-two | C | good | shows | owner override 80afa5ff77 (one options object) | pointer | One 3-positional site, branded, inside its Applicability (run-move.ts:45 `RunMove.complete`); trailing object at run-move.ts:30-33. |
| smallest-whole-value | C | several-requirements | not counted | none | sharpen | Two asks (smallest value; destructure options). Keep the first with one wrong→right example; overlaps naming-symbols#method-argument-types-from-the-model. |
| builder-for-a-rule-of-its-own | C | several-requirements | shows | none | sharpen | Builder half = minimal.md#deletion-test pass-through; keep only "a create copies by `Struct.pick`" (chat-messager.service.ts:105-106). |
| generator-stays-flat | C | several-requirements | shows | effect-style.md (old) F:R 11:2 | sharpen | Five asks in one. Its pull is row-codec.md:29-31's example, which should take the `Effect.fn`-argument form (chat-store.service.ts:58-65). |
| option-read-by-its-combinators | C | good | shows | none | pointer | `Option.match` 11 sites (chat-state.ts:23); one hand unwrap, `Option.getOrThrowWith` (file.repository.ts:23). Overlaps failures#failure-and-option-cross-once. |
| effect-per-element-is-for-each | C | good | shows | none | pointer | `Effect.forEach` 13 in source, `for (const` 0; tsgo `for-loop-push-to-for-each` off, so no check. |
| check-is-filter-or-fail | C | no-boundary | mixed | none | sharpen | 9 `filterOrFail`, yet 16 `return yield* new …Error` guards in generators (chat-policy.ts:12). Say it applies to a result piped, not a generator's guard. |
| rule-by-key-indexes-a-table | B | several-requirements | mixed | none | owner | Pulls against callbacks#one-frame-takes-the-step; "never `unknown`" broken: effect table `Record<StageKind, unknown>` (runtime/apps/web.app.ts:108, app.stack.ts:152). Owner decision 1. |

## functions.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| effectful-function-follows-llms | C | vague | mixed | functions.md churn 19 mods; handlers.md#handler-span links it as its why | sharpen | "follows LLMS.md" is uncheckable. State when a non-service static or helper is traced: sweep #84 real (queue-poll.ts:101 untraced vs app-env.ts:98 traced). |
| whole-result-is-an-effect-fn-argument | C | good | shows | 1 rejected finding refuted by a run (L1.50) | pointer | Its `+` block is chat-store.service.ts:58-65 verbatim; 22/0 repository methods, 6/0 api handlers (code-processes C20). |
| variable-named-after-the-span | C | good | shows | 1 kept against it (e6cfa7c83b L1.53, `record`) | pointer | 48 consts named for their span, 2 `remove` for `.delete` (chat-store.service.ts:46-88); Applicability visible in Aggregator. |
| composed-function-states-its-return | B | good | shows | none | keep | 3/3 cross-module `Effect.fn` generators state it (queue-poll.ts:104, db-migrate.ts:15, current-stage.ts:14); three instances won't teach the criterion. |
| pure-builder-returns-the-model | C | good | shows | none | merge -> design/naming-verbs.md#verb-marks-the-kind-of-work | naming-verbs already says `build` is pure; `build*` statics 24 (code-runtime-scripts conv 4). |

## composing.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| logic-in-a-generator-plumbing-piped | C | several-requirements | shows | 1 alchemy-move rejection "two rules pull apart" (`readTreeStage` recovery piped) | sharpen | Cut to "plumbing piped on its step"; `Effect.Do` 0; the fn-argument half is functions#whole-result's. |
| step-used-once-stays-in-its-flow | C | several-requirements | contradicts | owner override 6b953c2d1f (step pulled out); 2 alchemy-move rejections; design Conflict 6 | owner | Code cuts out once-used rule steps: `ChatPolicy.ensureNoActiveRun` 1 caller (chat-aggregator.service.ts:80). Owner decision 2. |
| service-read-with-yield | C | restates a check | shows | none | delete | `make lint` holds it (biome-effect.grit:59-92); only "opens on a service → generator" unchecked. The lint messages cite composing.md: repoint them. |
| subject-is-never-another-call | C | several-requirements | shows | history A#3: kept against it with a Later (03cf6c8af6) | sharpen | First sentence is `make lint` (grit:54); keep only "`.pipe` for a value with it, `pipe(value, …)` for data, never both". |
| policy-is-parts-and-a-preset | B | good | shows | none | keep | One instance, `LlmCall` (kernel/llm/llm-call.ts); its order and preset rules are not readable from one instance. |

## callbacks.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| callback-is-a-lambda | C | good | shows | E1 owner "ok" 2026-12-04 (lambdas) | pointer | 33 lambdas / 0 by name (chat.repository.ts:53); point-free pipe steps sit in its Applicability (message.repository.ts:46, queues.ts:269). |
| composable-function-takes-its-subject-last | C | several-requirements | shows | none | pointer | `RowCodec.decodeOne(Order)(row)`, `SchemaCodec.encode(codec)` (packages/schema); moves record-first (run-move.ts:45); `dual(` 0. |
| one-frame-takes-the-step | C | no-boundary | no-code | none | owner | No frame-with-step helper found; pulls against style#rule-by-key "never a predicate parameter". Owner decision 1. |

## schemas.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| invariant-in-the-schema | A | good | shows | schemas.md named once | keep | The constructor and every row decode enforce it; database.md:37-50 restates from the table side and should link here. |
| brand-with-schema-brand | B | several-requirements | shows | none | sharpen | Id half restates models.md#id-and-times-by-variant; keep "`Schema.brand`, never `Brand`" (Brand only as a type, schema-row-codec.ts:30). |
| json-schema-annotation-on-the-encoded-side | C | vague | mixed | none | sharpen | Names `annotateKey` (0 uses); the live case is `Schema.annotateEncoded` on a transformation (apps/rest-api/usage/usage-api.model.ts:22). Name it. |
| closed-set-is-literals | B | good | shows | none | pointer | `Schema.Literals` 11; subset by `.pick` + `Schema.is` (application/core/chat/domain/run/run-state.ts:13,16). |
| absence-has-one-spelling | A | bad-example | shows | none | sharpen | Row 3's `note === undefined` fails `make lint` (biome-effect.grit:95-98); use `...UndefinedOr.map(note, …)` as kernel/data/data-where.ts:47. |

## services.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| service-is-one-of-five-kinds | B | several-requirements | shows | services.md 21 mods | sharpen | Bullets 3 and 5 both define a `Context.Reference` with a default; fold 5 into 3. Three references exist (llm-request-usage.ts:27). |
| setting-by-who-knows-it | A | good | shows | churn: spend-limits Knowledge [D] rewrote it | keep | Home of the ladder; loads on `**/*.ts`, tooling.md only on config paths. Sweep #36 real=false: keys split by source. |
| no-port-before-one-implementation | B | no-boundary | contradicts | owner override 63b07afc3a (generic tag, one implementation) | sharpen | `LlmUsageMeter.Class` (kernel/llm/llm-usage-meter.ts:23) has one implementation; add Applicability: a kernel `Class` a module extends is no port. |
| service-method-requires-nothing | B | good | shows | owner overrode the agent once (spend-limits-5); outcome not read | keep | 0 single-line service shapes with a non-`never` `R`; tsgo `leaking-requirements` excluded from tsc (tsconfig.base.json:48). |
| service-key-names-its-folder | C | good | shows | none | pointer | 49/0 keys match their folder in source (application/core/chat/data/chat.repository.ts:32); tsgo `deterministic-keys` off. |
| service-built-beside-its-declaration | C | several-requirements | shows | none | pointer | 30+ services, 0 breaks (application/core/chat/services/run/run-store.service.ts:34-46). |

## layers.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| layer-provides-its-dependencies | B | several-requirements | shows | layers.md 39 mods, 14 REVIEW, 7 OWNER; E4 accepted then narrowed | sharpen | Applicability packs five cases in one sentence: make it a list. 22 `layerNoDeps` (chat-title-generator.service.ts:59-62). |
| handler-group-provides-its-services | B | no-boundary | contradicts | roadmap.md:1141-1142 Later: Applicability for a wrap's layer | sharpen | Routes provide `ChatMessager.layerWithLimits`, not `layer` (apps/api/api.layer.ts:40). Add: a wrap's `layer<Variant>` stands for `layer`. |
| layer-variant-is-a-static | B | several-requirements | shows | owner moved a fact here (2f8ce40565) | sharpen | Naming half restates naming-groups#exported-function-is-a-static-of-its-group; keep only the Lambda and middleware reasons. Sweep #51 real=false. |
| provide-from-the-nearest-dependency | C | absolute-but-broken | mixed | none | sharpen | "only for" two cases; `scripts/main.ts:30` `Layer.provideMerge(BunServices.layer)` is a third. Name it or change the code. |

## layers-clients.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| client-takes-settings-from-its-caller | B | good | contradicts | never cited (history.md); written 2026-12-14, after the code | owner | `LlmClient.layerClientFromConfig` reads `ANTHROPIC_API_KEY` itself (kernel/llm/llm.client.ts:50-56); database and S3 clients follow. Owner decision 3. |

## failures.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| refused-operation-is-a-typed-failure | A | no-boundary | shows | none | sharpen | "never an `Option.none`" vs `getFirst` (naming-verbs) and #not-found below. Add: an absence a reader turns into a failure is no refusal. |
| failure-raised-with-return | C | restates a check | shows | none | delete | tsgo `missingReturnYieldStar` default `error` (its docs, line 10), not turned off; code 16 `return yield* new` / 0 bare. |
| not-found-is-a-value-below-its-reader | B | no-boundary | mixed | none | sharpen | `UserNotFoundError()` carries no key (user-store.service.ts:38), `RunNotFoundError({ where })` (run-store.service.ts:63). Add: a credential's read carries none. |
| failure-and-option-cross-once | C | good | shows | none | pointer | `Effect.fromOption(…NotFoundError)` in 5/5 stores (chat-store.service.ts:61-64); `Option.match` with fail/succeed arms 0. |
| client-failure-no-caller-settles-is-a-defect | A | good | shows | rule id `client-failure-is-a-defect` renamed (history §4) | keep | Repositories die 31/0 (db-query.ts:18); `QueueError` typed as settled (sweep #93 real=false). Home: class-per-failure merges here. |
| cause-by-its-predicates | D | stale | shows | none | delete | v4 Cause is a flat `reasons` array (repos/effect/migration/cause.md:13-20); code uses `Cause.hasInterrupts`, `findErrorOption`; 0 `.reasons` reads. |

## error-classes.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| wire-error-is-a-schema-tagged-error | A | good | shows | none | keep | 6 Schema + 2 Data in chat, 0 breaks (chat.model.ts:31-39); the criterion (reaches the wire) is not readable from a class. |
| class-per-failure-a-caller-settles | B | good | shows | none | merge -> effect/failures.md#client-failure-no-caller-settles-is-a-defect | That block already says "a class per settlement"; only "after the client call's retries" is new, one clause. |
| errors-flat-and-declared | A | several-requirements | contradicts | owner chose "2. A" (L5.1 d256b1ee58), not written (roadmap.md:1145-1148) | sharpen | Write the owner's Applicability (a wrap on its service's tag declares on the shared shape, chat-messager.service.ts:44-52); cut workflow and tsgo-checked sentences. |
| error-an-operator-reads-has-a-message | C | no-boundary | mixed | none | sharpen | 3 wire errors lack the getter (run.model.ts:65,71; identity.model.ts:13), sweep #2, #30 real. Say whether a 401/409 wire error is "read by an operator". |
| one-name-per-failure | C | several-requirements | shows | stops Q6 merges here (design.md:200) | sharpen | "A field nobody reads is not written" is a general rule: give it its own id; wrapper clause repeats errors-flat-and-declared. |
| failed-record-keeps-its-text | A | good | shows | decision "A failed Run keeps its text" merges here (decisions.md:59) | keep | `ApiRun` drops `failure` (apps/rest-api/chat/chat-api.model.ts:15); ai.md and database.md should link here. |

## errors-and-logs.md

| unit | worth | text | code | record | verdict | note |
|---|---|---|---|---|---|---|
| one-purpose-per-combinator | C | no-boundary | shows | none | sharpen | `Effect.ignore({log})` only outside handlers (chat-messager.service.ts:112, queue-poll.ts:173); bound it so: not a message handler's tail (handlers.md). |
| log-names-the-work-and-its-outcome | C | good | shows | none | pointer | `'reply skipped'` + `Cause.fail(error)` 6/0 in queue handlers (apps/queues/chat/reply-to-message.handler.ts:21). |
| failures-in-one-tail | B | good | shows | restated by handlers#message-handled-once, errors-flat-and-declared, stops Q8 | keep | Home; 0 catch in api handlers, queue tails `catchTags` (chat-initialized.handler.ts:6-32). Others should link here. |
| nothing-changed-compares-with-equal | C | vague | contradicts | none | sharpen | `Equal.equals` 0 in source; the one diff uses `Schema.toEquivalence` (llm-price-policy.ts:7), as core.md:36 says. Replace; drop "errors as tests do". |

## Totals

59 units: keep 11, sharpen 26, pointer 12, merge 3, delete 3, owner 4 (decisions 1 covers two units).
Lines today 754 (`wc -l`). Estimate if applied: about 635 (pointers to one line, 3 deletes, 3 merges, layers-clients folded into layers.md after decision 3; sharpen roughly even, boundaries added, restated halves cut). Estimate by block length, not a script.

## Owner decisions

### 1. A varying step: a table keyed by a closed set, or a predicate the caller passes (style#rule-by-key-indexes-a-table, callbacks#one-frame-takes-the-step)
- Side A, style.md:72: "it indexes a table `as const satisfies Record<Key, …>`, never a predicate parameter or a chain of `if`s".
- Side B, callbacks.md:41-42: "one function taking that step, each caller passing its own in place, never a named alias per variant".
- Code: 14 `as const satisfies Record<` tables in source, keyed by a closed set (run-move.ts:18, app.stack.ts:21); no frame-with-step helper found. Two tables of effects are typed `unknown` against style.md:73 (runtime/apps/web.app.ts:108, runtime/app.stack.ts:152).
- Recommendation: a step chosen by a closed key set (a status, a stage) is a table; a step each caller writes over open data is a parameter. Drop "never a predicate parameter" from style.md and bound one-frame-takes-the-step to steps no closed key selects.
- Question: Drop "never a predicate parameter" from style.md:72 and add that boundary to both blocks? (yes takes the recommendation)

### 2. A step used once that is a piece of its model's rule (composing#step-used-once-stays-in-its-flow)
- Side A, composing.md:27: "used once, it stays in its flow: statements in a generator, or a named function expression in the `pipe`".
- Side B, name-and-body.md Q4: "a step is cut out under a name that passes 1 when two places use it or its model's rule holds it"; rule-conflicts.md settles it for A ("a step leaves it for a declaration only when two places use it").
- Code: once-used rule steps are cut out as policy statics: `ChatPolicy.ensureNoActiveRun` (1 caller, chat-aggregator.service.ts:80), `RunLimitPolicy.ensureBelow` (1 caller, chat-messager.service.ts:155). Record: owner pulled a step out against this line (6b953c2d1f); alchemy-move rejected two findings as "two rules pull apart".
- Recommendation: a piece of a model's rule leaves the flow even when used once (Q4); write it as this block's Applicability and delete the sentence from rule-conflicts.md, so one file settles it.
- Question: Add "a piece of its model's rule leaves the flow, however few its callers" as Applicability here, and cut the Q4 sentence from rule-conflicts.md? (yes takes the recommendation)

### 3. Who names a client's settings (layers-clients#client-takes-settings-from-its-caller)
- Side A, layers-clients.md:12-13: "a client of ours takes its settings as options, or as `Config` values its caller names … never a key of its own".
- Side B, workflow/tooling.md:16: "a service reads the setting it owns from `Config` in its own layer, as it is built".
- Code: `DatabaseClient.layerClientFromUrl(url: Config…)` (kernel/data/database.client.ts:46) and `S3Bucket.layer(options)` (packages/aws/s3/s3.client.ts:315) follow A; `LlmClient.layerClientFromConfig` reads `anthropicApiKey` itself (kernel/llm/llm.client.ts:50-56, since 341ef8c23a, before the rule on 2026-12-14).
- Recommendation: A for clients (2 of 3 already): the app's layer passes `Config.Redacted('ANTHROPIC_API_KEY')` to a `layerClientFromConfig(key)`; tooling's line stays for services; layers-clients folds into layers.md as one block.
- Question: Keep "a client takes its settings from its caller", change `LlmClient.layerClientFromConfig` to take the key's `Config`, and bound tooling's line to services? (yes takes the recommendation)

## Where I differ from the first inventory (libraries.md)

- core#native-code: keep → merge into module-named (one subject: Effect's module over native code).
- core#module-named: keep → sharpen (lookup without a boundary; Optic/Reducer/Combiner 0 uses).
- style#parameters-positional, option-read, effect-per-element; functions#whole-result, variable-named; callbacks#callback-is-a-lambda, composable; schemas#closed-set; services#service-key, service-built; failures#failure-and-option-cross-once; errors-and-logs#log-names: keep → pointer (worth C or B, the code shows each with 0 breaks; exemplars in the notes).
- style#generator-stays-flat: keep → sharpen; the fix of its conflict is row-codec.md's example, not this block.
- style#check-is-filter-or-fail: keep → sharpen (16 generator guards use `return yield* new`, a different subject the block should exclude).
- style#rule-by-key: also "never `unknown`" broken (web.app.ts:108, app.stack.ts:152), not in the first audit.
- functions#composed-function-states-its-return: "how many lack it: not counted" → 3/3 cross-module `Effect.fn` generators state it (my reading of which compose across modules).
- functions#pure-builder: keep → merge into naming-verbs (`build` is pure there).
- composing#service-read-with-yield: rewrite → delete (lint holds it; repoint the lint messages that cite composing.md).
- composing#step-used-once: rewrite → owner (code and the owner's override go against it).
- schemas#json-schema-annotation: delete → sharpen. Not without code: `Schema.annotateEncoded({ identifier })` on a transformation (apps/rest-api/usage/usage-api.model.ts:22) is the live case.
- services#setting-by-who-knows-it: merge → tooling becomes keep here. tooling.md loads only on config paths (toolkit.md:78), so a service author never loads it.
- services#no-port: keep → sharpen (owner override 63b07afc3a; the generic `LlmUsageMeter.Class` still has one implementation).
- layers#handler-group-provides-its-services: keep → sharpen (`ChatMessager.layerWithLimits`, api.layer.ts:40).
- failures#client-failure-no-caller-settles-is-a-defect: merge → keep; class-per-failure merges into it, not the reverse, as only this block holds the defect half.
- failures#cause-by-its-predicates: rewrite → delete (v4 has no tree; worth D).
- error-classes#error-an-operator-reads-has-a-message: keep → sharpen (sweep #2, #30 verified real).
- errors-and-logs#one-purpose-per-combinator: conflict → sharpen. Code uses `Effect.ignore` only outside handlers, so a boundary settles it. Correction: the first audit's "`tapError` 0 uses" is wrong: 3 (packages/aws/queue/message-queue.ts:126,146; queue-poll.ts:164).
- errors-and-logs#nothing-changed: conflict → sharpen (core.md and the code agree against it).

Cross-audit, other inventories:
- design.md Conflict 4 (`this` in statics vs layers.md `Layer.effect(this, this.make)`): layers.md keeps its form, 22 sites use it. The boundary belongs in naming-groups#static-called-by-class-name.
- design.md Conflict 6 is my owner decision 2. decisions.md C5 (`Effect.ignore`) is settled by the boundary on one-purpose-per-combinator. decisions.md C9 is errors-flat-and-declared's missing Applicability.
- decisions.md merges "Errors flat and declared", "A failed Run keeps its text", "Clients from the context" into these rules: consistent with keep/sharpen here.

## Checked

- `wc -l` and `grep -c '^### '` over the 12 files: 754 lines, 59 blocks.
- `git grep -nE/-nP` over `*.ts` minus repos and test paths for: `.reduce(`, `for (const`, `JSON.stringify`, `Equivalence|toEquivalence|Equal.equals`, `Order.`, `Match.`, `Optic|Reducer|Combiner|Formatter`, `Effect.forEach` (13), `filterOrFail` (9), `Predicate.and` (1), `as const satisfies Record<` (14), `fromEntries` (0), `Effect.fn.Return` (3), `Effect.Do\b` (0), `\bflow\(` (0), `\bdual\(` (0), `Brand` (2), `annotateKey|toJsonSchemaDocument` (0), `Schema.Literals` (11), `Context.Reference` (3), `layerNoDeps` (22), `Layer.provideMerge` (5 sites), `\bthrow\b|getOrThrow` (2), `Option.match` (11), `Cause.\w+`, `Schema.TaggedError` (10), `Data.TaggedError` (21), `override get message` (10), `catchTag`/`catchTags`/`catchReason`, `tapError` (3), `Effect.ignore` (4), `annotateLogs` (9), `Effect.fnUntraced` (43), `Effect.fn('` (126; 6 spans without a dot, runtime top-level), `return yield* new …Error` (16, bare 0), `Effect.fromOption`, `(Pick|Omit|Partial)<` without `Simplify` (28 lines, read), 3+ positional params (1), `UndefinedOr.`.
- Python over `git grep` of `'@app-template/…/<Name>'` keys vs file folder: 49 ok, 2 off (both in a test file).
- Read: kernel/llm/llm.client.ts:40-56, apps/api/api.layer.ts:25-45, chat-store.service.ts:40-70, chat-messager.service.ts:40-55,105-115, run-move.ts:25-50, web.app.ts:105-112, app.stack.ts:64-72,148-153, usage-api.model.ts:12-23, s3.client.ts:195-205, queue-poll.ts:125-135, message.repository.ts:42-48, queues.ts:265-271, kernel/llm/llm-usage-meter.ts (grep), .misc/lint/biome-effect.grit (grep), tsconfig.base.json:36-70 (grep), tsgo missing-return-yield-star.md:10, repos/effect/migration/cause.md:1-40, Cause.ts predicates (grep), workflow/tooling.md:10-30, roadmap.md:1140-1150, decisions.md:235-270.
- `git log` for layers-clients.md and `-S layerClientFromConfig`; `git show` 0d5c4e7b0e, 80afa5ff77, 63b07afc3a (messages); decisions-coverage.md on `chore/lab-team-harness` (spend-limits-5).
- code-sweep.json items 1, 2, 7, 9, 28, 30, 31, 36, 45, 51, 52, 73, 76, 79, 84, 93, 99 with their `verified` verdicts.

## Unverified

- That tsgo `missingReturnYieldStar` fires on `yield* new XError()` without `return` (from its doc, not probed).
- That tsc refuses a v3-style walk of a `Cause` (`cause._tag`) in v4; the delete of cause-by-its-predicates assumes it.
- Service shapes with a non-`never` `R` spread over several lines: not counted.
- Which functions "another module composes": my reading gives the three that state `Effect.fn.Return`.
- The outcome of the owner's override in spend-limits-5 (service-method-requires-nothing): not read.
- Whether `Equal.equals` and `Schema.toEquivalence` differ on a `Model.Class`: not run.
