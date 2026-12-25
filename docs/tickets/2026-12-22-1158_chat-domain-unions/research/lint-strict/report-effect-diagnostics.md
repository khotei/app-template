# Effect diagnostics: what could be stricter (@effect/tsgo 0.77.1, tree dc94660669)

**Answer.** 69 diagnostics that nothing enforces today refuse nothing in the tree and can become errors as they are. Six more groups hold a written rule or a found bug class, for 0 to 6 places changed each. The strongest is `schemaClassMissingBrand` limited to `Schema.Class`: it closes a hole one of your reviews already recorded. The disable comment can be refused by one line of `bun lint`. No typecheck cost was measurable: median of 6 runs 3.68 s before, 3.64 s with everything on.

**How it was run.** In a copy under the scratchpad, each of the 137 diagnostics outside the base error map was set to `error` alone, over today's config, with `effect-tsgo -b --force` (the compiler `make typecheck` starts). Counts are refusals. Each 0-finding diagnostic was then run on its own documentation example: 97 of 107 fired. The other ten are named under "Not run".

## Today

| | Count | Fails `make typecheck`? |
|---|---|---|
| Declared (`schema.json`) | 157 | |
| `error` in the base map | 20 | yes, everywhere |
| `error` by an override, in `application/`, `apps/rest-api`, `apps/queues` | 8 (date, uuid, fetch, env) | yes, there only |
| `error` by default, not named in the config | 13, all 0 findings | yes |
| `warning` by default, not named | 18, all 0 findings | yes, a warning fails the exit code too |
| `unstableApiUsage`, `experimentalApiUsage`, lowered to `suggestion` | 2 | no |
| `suggestion` by default | 59 (55 at 0 findings) | **no**, hidden by `includeSuggestionsInTsc: false` |
| `off` by default, not in the base map | 45, the 8 above among them | **no**, but for those 8 in their folders |

So the 31 default errors and warnings need no line. A misspelt rule name in the config fails by itself (TS377134).

## Group 1. On as they are: 69 diagnostics, 0 findings

**1a. They hold a clause that only review holds today.**

| Diagnostic | Refuses | Clause it holds |
|---|---|---|
| `allOfMapToForEach` | `Effect.all(ids.map(load))` | effect-module-for-the-shape: "never `Effect.all` over the list mapped to effects" |
| `forLoopPushToForEach` | a `for` that only pushes `yield*` results | the same rule. A loop with an early exit passes, as the rule allows (probe) |
| `preferEffectRecord` | `Object.keys(x)` | the same rule: "`Struct.keys`, not `Object.keys`" |
| `optionMatchToFromOption`, `resultMatchToFromResult` | a match that only builds succeed or fail | the same rule: `Effect.fromOption`, `Effect.fromResult` |
| `catchIfTagToCatchTag`, `catchAllTagDispatchToCatchTag`, `multipleCatchTag`, `catchTagToCatchReason` | tags picked by hand | the same rule: failures settled by `catchTag(s)`, `catchReason(s)` |
| `effectDoNotation` | `Effect.Do` | effect-generator-form: "never `Effect.Do`" |
| `unnecessaryFailYieldableError` | `yield* Effect.fail(new E())` | effect-generator-form: `return yield* new E()` |
| `catchRefailToTapError` | a catch that logs and fails again | log-recover-annotate-apart: a passed-on failure is logged by a tap |
| `onExitFailureToOnError` | `onExit` that acts on failure only | effect-write-to-its-follow-up-uninterruptible: the tail is `Effect.onError` |

**1b. They catch a bug or a step around Effect:** `errorPayloadShadowsName`, `abortControllerInEffect`, `newPromise`, `extendsNativeError`, `globalTimers`, `globalConsole`, `globalRandom`. The last three are on today only inside Effect code.

**1c. One spelling for one thing (49):** the `flatMap…`, `map…`, `match…`, `catch…To…`, `unnecessary…`, `effectSucceedWith…` families and the like; the full list is in the candidate below. They hold no clause and only make code uniform. One friction: `redundantOrDie` and `redundantMapError` refuse a generator whose every `yield*` ends in the same `orDie` or `mapError`, while error-channel-holds-what-callers-settle says a defect is raised "where it is read". A generator that also reads a service passes (probe).

**Two ways to write it:**
- **A. 69 lines in the map.** Explicit; an upgrade adds nothing by surprise. Long.
- **B. Two switches:** `includeSuggestionsInTsc: true` and `ignoreEffectSuggestionsInTscExitCode: false`, plus 15 lines for the ones that are `off`. Every suggestion fails, a later version's new ones too. The 36 suggestion findings below must be settled first, and the two stability rules set to `off` or given allow-lists. I ran it: exit 2 with exactly those 36.

## Group 2. On, with a little code brought to it

| Diagnostic | Findings | What changes | Worth |
|---|---|---|---|
| `schemaClassMissingBrand`, with `brandedSchemaClasses: ["Class"]` | 6, none in chat | 6 class headers by hand, one api test, two exports | **a real hole**, below |
| `schemaNumber` | 5 (4 in one test file) | `Schema.Number` → `Schema.Finite`, auto-fix | `ClusterPort` (`runtime/templates/aurora-database.template.ts:18`) accepts `NaN` |
| `yieldInCallArgument`, tests off | 4 (3 in source) | a `const` before the call, auto-fix | flow-reads-in-run-order; chat's source has 0 |
| `flatMapConditionalToFilterOrFail` | 1, a test | `Effect.filterOrFail`, auto-fix | effect-module-for-the-shape |
| `instanceOfSchema` | 1, a test | needs `Schema.is` and a retyped line | weak |
| `preferTypedSchemaDecoder` | 9 (7 in tests) | `decodeUnknown…` → `decode…`, auto-fix | the compiler checks the input; no clause |

**The brand.** `LlmUsagePeriod` and `LlmUsageGlobalBudgetTerm` have the same two fields, so one is accepted for the other. The review at `docs/tickets/2026-12-22-1158_chat-domain-unions/research/l16/modules-build-review.md:280` recorded that and left it.

```diff
// application/supporting/usage/domain/llm-usage-period/llm-usage-period.model.ts:7
- export class LlmUsagePeriod extends Schema.Class<LlmUsagePeriod>('LlmUsagePeriod')({
+ export class LlmUsagePeriod extends Schema.Class<LlmUsagePeriod, { readonly brand: unique symbol }>('LlmUsagePeriod')({
```

With the brand, handing over the term is TS2322; without it, it compiles (both run). The cost: a plain object no longer stands for the class, so `apps/api/__tests__/usage/usage.handler.test.ts:45,47,53` must build it with `new`, and the usage domain entry must export two more classes. At its default setting the diagnostic also covers the error classes: 21 findings, chat's own among them (`application/core/chat/domain/run/run.model.ts:28`). An error is already told apart by its `_tag`, so I would leave those out.

I applied the fixes of this table to the copy, except `flatMapConditionalToFilterOrFail` and the one place in `apps/e2e/api/chat.e2e.ts:96`. That `yield*` was then the only refusal left, and 598 of 598 unit tests passed.

## Group 3. On in some folders: 0 findings with the scope given

| Diagnostic | Scope that gives 0 | Holds |
|---|---|---|
| `globalDate`, `cryptoRandomUUID`, `globalFetch`, `processEnv` and their `…InEffect` twins | everywhere; tests outside `application/`, `apps/rest-api`, `apps/queues` off | widens the ban of `application/CLAUDE.md` to `kernel/`, `packages/`, `runtime/`, `scripts/`, the web |
| `asyncFunction` | everywhere, tests off | promises stay at the edge |
| `strictEffectProvide` | `application/`, `kernel/`, `apps/rest-api`, `apps/queues`, tests off | unit-closes-over-its-own-dependencies |
| `preferEffectString`, `preferEffectArray` | all but `packages/`, `apps/web`, `apps/e2e`; tests off | effect-module-for-the-shape: `Array as Arr`, `String as Str` |
| `globalJson`, `globalJsonInEffect` | `application/`, `apps/rest-api`, `apps/queues`, tests off | part of effect-module-for-the-shape: no `JSON.stringify` for a log's text |
| `experimentalApiUsage`, `effect/ui` allowed in `apps/web` alone | everywhere | an experimental module enters only by a config line |

Gap: `Bun.env['X']` passes `processEnv` (probe).

`unstableApiUsage` can work the same way: an `allowedUnstableApis` list of 24 entries gives 0 findings, and any new unstable module then needs a line. This is a new reason against today's "suggestion", which was chosen because each import would fail. The cost is a long list, so I rate it optional.

## Group 4. The disable comment

What a probe showed at this version:
- `// @effect-diagnostics-next-line <name>:off` silences one line; `// @effect-diagnostics <name>:off`, `*:off` and `:skip-file` silence a file. Even `floatingEffect` can be silenced.
- **An unused directive already fails the gate** (TS377000, exit 2). The roadmap's item does not say so.
- `@ts-expect-error` and `@ts-ignore` do not silence an Effect diagnostic, and a directive does not silence a real type error (TS2375 stayed).
- The language service has no option that forbids directives.

`bun lint` can refuse them with a built-in rule:

```diff
// bunfig.toml, [lint.rules]
+ "no-warning-comments" = ["error", { terms = ["@effect-diagnostics"], location = "anywhere" }]
```

It caught all 11 directives in my probes, line, block and JSDoc, and finds 0 in the tree. An exception stays possible and visible: `// eslint-disable-next-line no-warning-comments -- <reason>` above the directive (run). The lint takes 1.5 to 2.9 s with or without it. It contradicts `tsconfig.base.json:35-36`, which says a production site opts out "by a directive with its reason"; that comment would name the new form.

## Group 5. Leave off

| Diagnostic | Findings | Why |
|---|---|---|
| `preferSchemaTaggedError` | 22 | fights wire-error-is-a-schema-tagged-error (strict): `application/core/chat/domain/run/run.model.ts:50` |
| `noStaticLayerOnService` | 67 | fights layers-are-statics-of-their-service: `application/core/chat/controllers/user-chat-controller.ts:173` |
| `newSchemaClass` | 251 | refuses `new`, chat's form: `application/core/chat/domain/run/run-factory.ts:26` |
| `deterministicKeys` | 44 | all four `keyPatterns` refuse all 44: the tool puts the file's name in the key or drops the path, our rule writes folder and class: `user-chat-controller.ts:76` |
| `effectFnOpportunity` | 0 | at its default option it refuses nothing. With `effectFn: ["untraced"]` it refuses `(id) => Effect.gen(…)`, which effect-function-form wants, but also the piped form that rule allows |
| `missingPipeableSignature` | 18 | asks for a second call form that pipeable-function-takes-its-subject-last limits |
| `missedPipeableOpportunity` | 26 | taste: refuses `f(g(x))`, chat's `reply-to-message.use-case.ts:117` |
| `apiStabilityLeak` | 1478 | noise for an app |
| `schemaSync` | 5 | the sync decode inside Effect is already refused; the rest are test helpers and one stack value |
| `nodeBuiltinImport` | 1 | the one place is a module constant (`kernel/data/data-migrations.ts:1`), where Effect's `Path` is a service |
| `preferBarrelImport` | 1 | only the generated web client |
| `preferNamespaceImport` | 1248 | the opposite of our imports |
| `preferSchemaOverJson` | 5 | marked deprecated in favour of `globalJson` |
| `missingEffectServiceDependency`, `schemaUnionOfLiterals` | 0 | for Effect 3 only |

If you want keys checked by a machine, the other way is to change the form clause of service-key-is-unique-by-its-path to the tool's `<folder>/<file>/<Name>`; all 44 are then auto-fixable. Nothing else argues for it.

## Order I would propose
1. Groups 1a and 1b, and the comment gate (0 findings).
2. The brand, `schemaNumber`, `yieldInCallArgument`.
3. Group 3.
4. Group 1c, only if uniform spelling is worth 49 more lines, or switch B.

A new gate rule normally may not be how a difference between code and rules ends (difference-ends-in-rule-or-code); here it is your own order, so the commit should say so.

## Not run or not certain
- Ten documentation examples did not fire their own diagnostic. Five are for Effect 3 (`genericEffectServices`, `missingEffectServiceDependency`, `nonObjectEffectServiceType`, `schemaUnionOfLiterals`, `scopeInLayerEffect`). `preferBarrelImport` and `preferNamespaceImport` need their package list and `effectFnOpportunity` its option; all three were rerun so and fire. `classSelfMismatch` and `duplicatePackage` were not seen firing; both are on by default already.
- The auto-fixes themselves were not run: "auto-fix" is what each rule's page says. My fixes were made by hand.
- No e2e test ran, so `Schema.Finite` on the cluster's port was not seen on a deploy.
