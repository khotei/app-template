# Portability audit: slice effect-core

Scope: every `###` block of `/Users/v/lab/app-template/.claude/rules/effect/{core,style,functions,composing,callbacks,schemas,services,layers,layers-clients,failures,error-classes,errors-and-logs}.md`, 58 blocks (branch `docs/rules-cleanup`).

Symbol check: `git -C /Users/v/lab/app-template grep -l '<symbol>' -- '*.ts' ':!repos'`. These exist in the tree (so they are ties): `SchemaId` (9 files), `RowCodec` (12), `Where.encode` (7), `class Transaction` (packages/db/db-transaction.ts:4, with `run` at :8), `AppEnv` (15), `HandledQueue` (3), `DatabaseClientTest` (12), `layerFromConfig` (8), `layerClientFrom*` (11), `ApiServicesLayer`/`ApiRoutesLayer` (apps/api), `ApiAppLambda` (runtime/apps/api.app.ts:27), `*Aggregator` (5), `*Controller` (7), `SchemaCodec` (12), `RunMove` (the "move" concept), `-middleware.layer.ts` (apps/api), `@app-template/` (179), Queues `handle` (packages/aws/queue/queues.ts:53), `apps/CLAUDE.md`, make targets `lint`/`typecheck` (Makefile:157,171).
Neutral examples (0 hits, not ties): `OrderWhere`, `OrderStore`, `OrderMove`, `OrderState`, `AuditSink`, `PaymentCall`, `OrderRepository`, `StockStore`.

Tie kinds: R = link to another rule file, D = link to docs/knowledge, a decision or an external doc, P = repository path, S = app symbol / make target / project convention name, H = ticket, history, project process, V = path into `repos/`.

Every file's frontmatter is `paths: ["**/*.ts"]` (no `.tsx` exists outside repos: `git ls-files '*.tsx' | grep -v ^repos/ | wc -l` → 0). Every file also opens with a line of links to sibling rule files (22 such links in all, not counted per block below).

## core.md

| rule id | class | ties (kinds and counts) | why from Purpose alone? | group role | note |
|---|---|---|---|---|---|
| api-checked-against-the-vendored-source | mixed | V7 (L13-19) | yes ("this is Effect 4") | general (verification) | Pattern: check every Effect API at its source, never memory, Effect 4. Project fact: where the source lives (`repos/effect/...` map, LLMS.md, migration guides). Cut after "never memory". Subject also covers plans, which `paths:` cannot express (CLAUDE.md compensates). |
| other-packages-checked-at-their-source | mixed | V1 (L24), P1 `<workspace>/node_modules` (L25), H1 "Drizzle's rc line" (L26) | yes, but the reason is a project fact (Bun isolated linker) | narrows api-checked… to non-Effect packages | Pattern: check at source. Facts: vendored Drizzle path, isolated linker. |
| module-named-for-the-value-or-the-purpose | stack-pattern | V2 (L38-39) | yes | general (modules group) | Effect. Cut the lookup paths. |
| native-code-to-the-module-it-misses | stack-pattern | 0 | no (states the equivalence, the reason lives in module-named…) | narrows module-named… to native shapes | Effect. Applicability declared (`??`, ternary). |
| utility-types-from-types | stack-pattern | 0 | yes | standalone | Effect `Types`, type-fest. |
| shape-copies-its-precedents-mechanisms | portable-after-trim | V2 `repos/effect`, `repos/alchemy` (L63); R4 (L75-77) | yes | general for new abstractions; yields to layers/schemas/error-classes (declared) | Cut: name "the library's source" instead of the two vendored repos; the plan/commit-body clause is workflow, fine on the same stack. |

## style.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| parameters-positional-up-to-two | portable | 0 | yes | general (signatures) | Neutral `Order` examples. |
| smallest-whole-value | portable | 0 | yes | general (signatures) | |
| builder-for-a-rule-of-its-own | stack-pattern | 0 | yes | general for builders; complemented by functions › pure-builder-returns-the-model | Effect `Struct.pick`, `withConstructorDefault`. "a create" is undefined vocabulary pasted alone. Builders have two homes (here and functions.md). |
| generator-stays-flat | stack-pattern | 0 | yes | general (control flow in a generator) | "never a lone `flatMap` piped on one [yield*]" meets composing › logic-in-a-generator… (see overrides E). |
| option-read-by-its-combinators | stack-pattern | 0 | yes | general (Option) | narrowed by failures › failure-and-option-cross-once. |
| effect-per-element-is-for-each | stack-pattern | 0 | yes | standalone | |
| check-is-filter-or-fail | stack-pattern | R1 (L65) | yes | narrows generator-stays-flat "guard clauses" to checks on a result | see overrides B. Uses neutral `OrderState`. |
| rule-by-key-indexes-a-table | portable-after-trim | S1 `make lint` (L77-78); S-ish "a queue's, a mode" (L75) | yes | standalone; complements schemas › closed-set-is-literals | Cut the `make lint` sentence. Rule packs four requirements (table, typed rows, data not choice, total read). |

## functions.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| effectful-function-follows-llms | mixed | V1 `repos/effect/LLMS.md › Using Effect.fn…` (L14) | yes | general (effectful function form) | Requirement delegates its content to the vendored doc: pasted alone it says only the span format. Cut needs the LLMS section's content inlined, not just the path removed. |
| whole-result-is-an-effect-fn-argument | portable-after-trim | R1 (L23); S2 in example `RowCodec`, `Where.encode` (L31-40) | yes | narrows composing › logic-in-a-generator… to whole-result plumbing (declared both ways) | Effect. Cut: replace `RowCodec`/`Where` in the diff with neutral names. |
| variable-named-after-the-span | mixed | R1 service-roles.md (L56); S3 `<Root>Aggregator`, `<Actor><Root>Controller`, `<Model>Store` (L51-54) | yes | narrows effectful-function… (span) to the variable | Pattern: name = span's last segment. Project fact: the service-role taxonomy in Applicability. |
| composed-function-states-its-return | portable-after-trim | S1 "the queue list's `handle`" (L65, packages/aws/queue/queues.ts:53) | yes | standalone | Cut: generalise the exception to "a function whose type another API already checks". |
| pure-builder-returns-the-model | stack-pattern | 0 | yes | complements style › builder-for-a-rule-of-its-own | Effect. |

## composing.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| logic-in-a-generator-plumbing-piped | stack-pattern | R2 (L19, L22) | yes | general (composition) | Effect. |
| step-used-once-stays-in-its-flow | mixed | R1 layering.md (L32); S2 `<Root>Aggregator`, a transaction's `run` (L30-31, packages/db/db-transaction.ts:8) | yes (thin: "the flow reads whole") | general for placement of a step; yields to layering's aggregator rule (declared) | Cut the transaction and aggregator clauses; they are project roles. |
| service-read-with-yield | portable-after-trim | S1 `make lint` (L39); V1 `repos/effect/migration/services.md` (L42) | yes | standalone | Cut the lint sentence and the vendored citation (keep the quoted reason). |
| subject-is-never-another-call | portable-after-trim | S1 `make lint` (L46) | yes | standalone | Effect pipe forms. |
| policy-is-parts-and-a-preset | stack-pattern | 0 (example `PaymentCall` neutral) | yes | narrows logic-in-a-generator… to plumbing several sites share (declared) | Effect. |

## callbacks.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| callback-is-a-lambda | portable-after-trim | D1 effect.website (L20, external, portable); V1 LLMS.md (L21); S1 `RowCodec` in example (L24-25) | yes | general (callbacks) | Cut the vendored mention and `RowCodec`. Its "arrow whose body is one pipe" meets composing › service-read-with-yield (overrides F). |
| composable-function-takes-its-subject-last | portable-after-trim | S2 `SchemaCodec.encode` (L34), "a move" (project concept `RunMove`) (L34) | yes (partly) | narrows callback-is-a-lambda (declared in Purpose) | "a move" is undefined pasted alone. |
| one-frame-takes-the-step | portable | 0 | yes | standalone | Example uses Effect `Arr`, `Num`; the rule text names no library. |

## schemas.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| invariant-in-the-schema | stack-pattern | 0 | yes | general (schemas) | Effect Schema. |
| brand-with-schema-brand | mixed | S1 `SchemaId.build`, P1 `@app-template/packages/schema` (L20); R1 drizzle/models.md (L21) | yes (partly) | narrows invariant-in-the-schema to brands | Pattern: `Schema.brand`, never `Brand`; constrained values are brands. Project fact: how this app builds ids (cut the "An id is…" sentence to the map). |
| json-schema-annotation-on-the-encoded-side | stack-pattern | 0 | yes | standalone | |
| closed-set-is-literals | stack-pattern | 0 | yes | standalone; complements style › rule-by-key… | |
| absence-has-one-spelling | mixed | R1 drizzle/where.md (L48); S1 the service `where` convention, "the api's schema" (L48) | yes | general (absence); sits beside failures › refused-operation… (scope boundary implicit) | Table rows 1, 3, 4 portable; row 2 depends on this project's `where` object convention. |

## services.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| service-is-one-of-five-kinds | mixed | R2 layering.md, use-cases.md (L28-29); S4 `Transaction`, `<Message>Queue`, `layerFromConfig`, "a chat's context's limit of tokens" (L18-31) | yes | general (services) | Pattern: a service only when the context gives something. Facts: example list. Bullets 3 and 5 both describe `Context.Reference`, so "five" counts one kind twice. |
| setting-by-who-knows-it | mixed | R1 workflow/tooling.md (L40); S2 `AppEnv`, `layerFromConfig` (L37-38); deploy-stack facts (Lambda binding) | no (explains one branch, the Lambda/deployer case) | general (settings) | Pattern: classify a value by who knows it. Facts: `AppEnv`, Lambda bindings, the how-to link. See overrides C. |
| no-port-before-one-implementation | portable-after-trim | D1 decision (L48) | yes | narrows service-is-one-of-five-kinds (port kind) | Cut the link. |
| service-method-requires-nothing | stack-pattern | D1 effect.website (L57); V1 LLMS.md (L59) | yes | standalone | Cut the vendored mention. |
| service-key-names-its-folder | portable-after-trim | P1/S1 `'@app-template/<folder>/<Name>'` (L63) | yes (thin) | standalone | Cut: `@<scope>/`. |
| service-built-beside-its-declaration | stack-pattern | 0 | yes (thin) | standalone | Effect. |

## layers.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| layer-provides-its-dependencies | mixed | P3 `adapters/`, `queues/`, `services/` (L23-25); D2 architecture.md, decision (L26, L29); V2 ai-docs files (L32-34); S1 `Transaction` (L40) + Alchemy binding (L28) | yes | general (layers) | Requirement and example portable; Applicability is the project map (module folders, import guard, Alchemy-built clients). |
| handler-group-provides-its-services | mixed (near project-fact) | S4 `<App>ServicesLayer`, `<App>RoutesLayer`, `<App>Queues`, the platform list "database's client, queues' sends, assistant" (L46-50); V1 `70_project-structure.ts` (L52) | yes | narrows layer-provides… to app roots and handler groups | Pattern: entry provides platform only, handler group provides service layers. The rest is this app's composition. |
| layer-variant-is-a-static | mixed | R1 naming-symbols.md (L60); D1 decision (L68); S4 `layerClientFrom<Source>`, `<App>App`, `<App>AppLambda`, `layer<Host>` (L62-65); P1 `<folder>-middleware.layer.ts` (L69) + the contract guard | yes for Requirement, no for Applicability | narrows layer-provides… to variants | Applicability (10 lines) is project fact: hosts, Alchemy, Lambda, middleware file. Its middleware clause departs from the block's own Purpose (separate file = cycle), justified by a project guard. |
| provide-from-the-nearest-dependency | portable-after-trim | S2 `DatabaseClientTest` (L77), `HandledQueue.poll` (L79) | yes | standalone | Cut the named exceptions; "one is the workers' pool" is unreadable pasted alone. |

## layers-clients.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| client-takes-settings-from-its-caller | portable-after-trim | D1 tooling.md (L15) | yes | narrows services › setting-by-who-knows-it to clients (undeclared, overrides C) | A one-block file with the same `paths:` as layers.md. |

## failures.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| refused-operation-is-a-typed-failure | stack-pattern | 0 | yes | general (failures) | Example `getOne → OrderNotFoundError` vs not-found-is-a-value… (overrides A). |
| failure-raised-with-return | stack-pattern | V1 LLMS.md (L28) | yes | standalone | `<Model><Problem>Error` is a naming convention, neutral. |
| not-found-is-a-value-below-its-reader | portable | 0 | yes | narrows refused-operation… to repositories and ports (undeclared, overrides A) | |
| failure-and-option-cross-once | stack-pattern | R1 (L43) | yes | narrows style › option-read-by-its-combinators | Declared link to errors-and-logs. |
| client-failure-no-caller-settles-is-a-defect | stack-pattern | R1 (L52) | yes | narrows refused-operation… to client failures | "the queue delivers again" presumes a queue but reads generically. |
| cause-by-its-predicates | stack-pattern | V1 migration/cause.md (L59) | yes (thin) | standalone | |

## error-classes.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| wire-error-is-a-schema-tagged-error | portable-after-trim | P1 `apps/CLAUDE.md` (L15) | yes | general (error classes) | Cut the path. |
| class-per-failure-a-caller-settles | portable | 0 | yes | general (granularity) | Restated inside errors-flat-and-declared. |
| errors-flat-and-declared | mixed | D1 decision (L39); S1 `make typecheck` (L34); H1 "the step's report", `Decision:` line (L35-36); api/worker handler roles | yes | general (error types) | Pattern: flat tagged errors, exact unions, `never` at units no caller answers. Cut: make target and the last sentence (lab process). Overlaps class-per-failure… and errors-and-logs › failures-in-one-tail. |
| error-an-operator-reads-has-a-message | stack-pattern | 0 | yes | standalone; feeds errors-and-logs › log-names… | |
| one-name-per-failure | portable | 0 | yes | narrows errors-flat… (wrapper exception declared both ways) | |
| failed-record-keeps-its-text | portable-after-trim | D1 decision (L72) | yes | standalone | "failed record" is this app's concept (runs) but reads as a general policy. |

## errors-and-logs.md

| rule id | class | ties | why? | group role | note |
|---|---|---|---|---|---|
| one-purpose-per-combinator | stack-pattern | 0 | yes | general (logging, recovery, annotation) | Its Applicability (log in the ending catch) is declared inside the block. |
| log-names-the-work-and-its-outcome | stack-pattern | R1 (L29) | yes | narrows one-purpose… to the log text | |
| failures-in-one-tail | portable | 0 | yes | general (where failures are handled) | "a service fails its own record" leans on the failed-record concept. |
| nothing-changed-compares-with-equal | portable-after-trim | D1 tooling.md › Tests (L42) | yes | standalone | Cut loses "errors as tests do": needs inlining. Its subject is not about errors or logs (file placement). |

## Totals

58 blocks: portable 7, portable-after-trim 15, stack-pattern 23, project-fact 0, mixed 13.
Ties inside blocks: R 19, D 10 (8 internal docs, 2 effect.website), P 8, S 33, H 2, V 21. Plus 22 rule links in the files' opening lines.

## Project facts to rehouse

- Where the library sources live (`repos/effect/LLMS.md`, `migration/`, `packages/effect/*.md`, `repos/drizzle/drizzle-orm/src`, `ai-docs`) — now in core.md#api-checked-against-the-vendored-source, #other-packages-checked-at-their-source, #module-named-for-the-value-or-the-purpose, and as citations in 9 more blocks.
- Bun isolated linker leaves the root without a workspace's packages — now in core.md#other-packages-checked-at-their-source.
- `make lint` refuses service combinators, nested calls, a lookup piped into `orDie` — now in composing.md#service-read-with-yield, #subject-is-never-another-call, style.md#rule-by-key-indexes-a-table.
- `make typecheck` fails on `unknown`/`any` in an error channel — now in error-classes.md#errors-flat-and-declared.
- Ids are branded UUIDs built by `SchemaId.build` of `@app-template/packages/schema`, generated by the model's insert variant — now in schemas.md#brand-with-schema-brand.
- Services' `where` object convention for optional narrowing — now in schemas.md#absence-has-one-spelling (row 2).
- Service roles `<Root>Aggregator`, `<Actor><Root>Controller`, `<Model>Store` and their method naming — now in functions.md#variable-named-after-the-span, composing.md#step-used-once-stays-in-its-flow.
- Queue registry `handle` checks a handler's `never` error — now in functions.md#composed-function-states-its-return.
- `Transaction` service with `run`; queue sends as `<Message>Queue`; per-stage settings by `layerFromConfig`; chat token limit as a `Context.Reference` — now in services.md#service-is-one-of-five-kinds.
- Settings: `AppEnv` in a process, bindings in a Lambda — now in services.md#setting-by-who-knows-it.
- Service key scope `@app-template/` — now in services.md#service-key-names-its-folder.
- Module folders `adapters/`, `queues/`, `services/`, their import guard; clients built from Alchemy bindings — now in layers.md#layer-provides-its-dependencies.
- App composition: `<App>ServicesLayer`/`<App>RoutesLayer`, `<App>Queues` chain, platform = database client, queue sends, assistant — now in layers.md#handler-group-provides-its-services.
- Host layers `layerClientFrom<Source>`, `<App>App.layer<Host>`, `<App>AppLambda` in the stack, Alchemy runs init at plan on Bun, middleware layer file `<folder>-middleware.layer.ts` — now in layers.md#layer-variant-is-a-static.
- `DatabaseClientTest` and the workers' pool (`HandledQueue.poll`) as the `provideMerge` exceptions — now in layers.md#provide-from-the-nearest-dependency.
- The api serves a wire error with its class's status (`apps/CLAUDE.md`) — now in error-classes.md#wire-error-is-a-schema-tagged-error.
- Lab process: a check given up is a question in the step's report, not only a `Decision:` line — now in error-classes.md#errors-flat-and-declared.
- How models and errors are compared in tests — now behind a link in errors-and-logs.md#nothing-changed-compares-with-equal.

## Groups and undeclared overrides

Groups (general → narrower):
- Verification: core › api-checked… → other-packages… (non-Effect), shape-copies… (new abstractions).
- Modules: core › module-named… → native-code… ; utility-types… alone.
- Signatures: style › parameters-positional…, smallest-whole-value (both general).
- Builders: style › builder-for-a-rule-of-its-own + functions › pure-builder-returns-the-model (two files, one topic).
- Function form: functions › effectful-function-follows-llms → variable-named-after-the-span, composed-function-states-its-return.
- Composition: composing › logic-in-a-generator… → functions › whole-result… (declared), composing › policy-is-parts… (declared); style › generator-stays-flat → check-is-filter-or-fail.
- Callbacks: callbacks › callback-is-a-lambda → composable-function-takes-its-subject-last (declared), style › check-is-filter-or-fail (declared).
- Option/absence: style › option-read… → failures › failure-and-option-cross-once; schemas › absence-has-one-spelling.
- Schemas: invariant-in-the-schema → brand-with-schema-brand.
- Services: service-is-one-of-five-kinds → no-port-before-one-implementation; setting-by-who-knows-it → layers-clients › client-takes-settings-from-its-caller.
- Layers: layer-provides-its-dependencies → handler-group…, layer-variant…; provide-from-the-nearest… alone.
- Failures: refused-operation… → not-found-is-a-value…, client-failure…; error-classes › errors-flat-and-declared → class-per-failure…, one-name-per-failure (declared wrapper exception).
- Handling and logs: errors-and-logs › failures-in-one-tail (general) ; one-purpose-per-combinator → log-names…; error-classes › errors-flat-and-declared restates the tail for worker handlers.

Undeclared overrides:
- A. failures › refused-operation-is-a-typed-failure ("never an `Option.none`") vs failures › not-found-is-a-value-below-its-reader (a repository or port answers not-found with an `Option`). Neither says the second is an exception; the first block's example has `getOne` fail with `OrderNotFoundError`, which is right only for the reader level.
- B. style › generator-stays-flat ("guard clauses") with failures › failure-raised-with-return (`return yield* new …Error` behind a guard) vs style › check-is-filter-or-fail (a check on an effect's result is `Effect.filterOrFail`). Inside a generator, after `const x = yield* step`, which form applies is not stated.
- C. services › setting-by-who-knows-it (an owner-set value → a service whose static `layerFromConfig` reads its own `Config`) vs layers-clients › client-takes-settings-from-its-caller (a client never reads a key of its own). A client is one of the service kinds (services › service-is-one-of-five-kinds, bullet 2), yet neither block marks the client case as the exception.
- D (plausible). style › generator-stays-flat ("never a lone `flatMap` piped on one `yield*`") vs composing › logic-in-a-generator-plumbing-piped ("a one-step transformation is a combinator", plumbing piped onto its step): `yield* step.pipe(Effect.flatMap(decode))` is banned by one, allowed by the other's wording.
- E (minor). callbacks › callback-is-a-lambda (a function whose steps feed each other is an arrow over one pipe) vs composing › service-read-with-yield (a function that opens on a service is a generator): precedence unstated.

Scope vs `paths:`: every file loads on `**/*.ts`, while most Subjects name a narrower scope (a service, a layer, an error class, a schema, a generator), and core's two verification rules also cover plans, which no glob can match. No Subject names a scope wider than the glob.
