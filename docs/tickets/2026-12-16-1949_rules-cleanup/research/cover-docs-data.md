# Cover: docs-data (database.md, aws.md, ai.md) against the basis

Researcher, rules-cleanup L1, 2026-12-16. Tree `/Users/v/lab/app-template` on `docs/rules-cleanup`
(HEAD `13cd16de37`), read-only. Inputs read whole: `lab.md`, the five `basis-*.md`,
`research/verify-kn-data.md`, the three docs (`cat -n`), the `CLAUDE.md` files of `application`,
`apps`, `kernel`, `packages`, `runtime`, `scripts`, and today's `drizzle/entities.md`,
`drizzle/repositories.md`, `alchemy/alchemy.md`; `verified.md` §2 and `merged.md` A1/A3/A4/A17
rows by `grep`. A proposal; the owner decides.

**In short.** 161 binding units across the three files (database 88, aws 49, ai 24):
covered 72, widen 10, new rule 1, project fact 14, human only 57, process 0, cut 7.
- Of the 8 ranges `verified.md` lists, none needs a new principle: `:48-76` splits into one
  covered clause, two widenings of `invariant-held-by-the-database`, one of
  `implied-value-is-stored`, one project fact (names) and one Drizzle idiom (the null order);
  `:371-384` is a project fact plus one widening of `deployed-contract-renamed-by-migration`;
  `aws.md:209-210` widens `disposable-resource-in-the-scope-that-closes-it`.
- Found beyond the list: `ai.md:120-127` (a call without `billTo` goes unmetered, in no
  instruction: `git grep billTo -- .claude '*CLAUDE.md'` prints nothing); `ai.md:200-204` (the
  `effect/ai` modules left out, which `effect-module-for-the-shape` would otherwise ask for);
  `database.md:74-76` against `implied-value-is-stored`; `database.md:37-45` against
  `one-source-per-fact`'s compared-copy clause; `database.md:194-201` and `:385-389`.
- Every library idiom was read in `repos/`: Drizzle 1.0.0-rc.6, Alchemy 2.0.0-beta.88 (below).

## Library facts checked at the source

| Claim (doc line) | Source | Holds? |
|---|---|---|
| `desc()` indexes nulls last (database.md:57-59) | `repos/drizzle/drizzle-orm/src/pg-core/columns/common.ts:551-569` (`nulls: this.config.nulls ?? 'last'`; `desc()` sets `order` only); `drizzle-kit/src/dialects/postgres/drizzle.ts:551-554` (an explicit `'last'` gives `nullsFirst = false`); `convertor.ts:532-537` renders `DESC NULLS LAST` | yes. The app's index: `kernel/data/chat/chat.table.ts:38` `.desc().nullsFirst()`, migration `"created_at" DESC` |
| a `one` relation renders `limit 1` and holds no order (database.md:145-148) | `pg-core/dialect.ts:786,798` (`mode === 'first'` → `limit 1`), `:894` (a `one` relation queried in `'first'` mode), `:809` (order only from the read's `orderBy`); `relations.ts:1699-1705` (`OneConfig`: `from`, `to`, `where`, `optional`, `alias`, no order) | yes |
| a relation joins "on their equality only" (database.md:134) | `relations.ts:1702` `OneConfig.where` | **no**: a relation also takes a `where` |
| a relational query aliases its table (database.md:148-150) | `pg-core/dialect.ts:794` `aliasedTable(table, 'd0')` | yes |
| Drizzle throws on `undefined` and `null` in a filter (database.md:191, 226) | `relations.ts:2004-2008` (`undefined` throws by name); `null` is `typeof 'object'` and reaches `Object.entries(null)` at `:2016` | yes, by reading; not run |
| a bucket can abort incomplete multipart uploads (aws.md:209-210) | `repos/alchemy/packages/aws/src/S3/Bucket.ts:178-180` (`lifecycleRules`, "abort-incomplete-MPU") | yes |
| "900 s, the cap Alchemy beta.88 puts on a Lambda, below AWS's 1,800 s" (aws.md:347-348) | `repos/alchemy/packages/aws/src/Lambda/Function.ts:437` "Lambda's 900-second maximum"; `InvocationDeadline.ts:138` `MAX_LAMBDA_TIMEOUT_SECONDS = 900` | **no**: 900 s is Lambda's own maximum |

## 1. Every binding unit

Fates: **covered**, **widen** (clause in §2), **new rule** (§3), **project fact** (line in §4),
**human only**, **cut**. Rules are named as in the basis files.

### database.md (88)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :1-13 | the map; every query an `Effect` | human only | — | the driver makes it so |
| :17-21 | table in `kernel/data/<topic>/`, entity and repository in the writing module's `data/` | human only | — | the code shows it 6 of 6 (`git ls-files '*.entity.ts' '*.repository.ts'`) |
| :22-24 | tables form a DAG, import no entity | covered | `kernel/CLAUDE.md:27-28` + dependencies-point-one-way | already a project fact |
| :25-26 | tables the one declaration; migrations and entities derived | covered | one-source-per-fact | |
| :28-30 | `snakeCase.table` | human only | — | 6 of 6 tables use it |
| :31-36 | ids and times from the model's variants, never the database's clock | covered | effect-model-variants | also `application/CLAUDE.md:9-11` |
| :35-36 | `uuidv7()` needs Postgres 18 | human only | — | |
| :37-45 | an enum or check declared in the data layer; the model declares it again, never importing | widen | one-source-per-fact (W9); else covered by `kernel/CLAUDE.md:27-30`, `application/CLAUDE.md:16-17` | the basis rule would ask for a test comparing `RunStatus` (`run.model.ts:11`) with `runStatuses` (`run.table.ts:40`); none exists, only `activeRunStatuses` (`run-store.service.test.ts:78`) |
| :45-47 | a changed literal fails `make migration-check` | human only | — | a check prints it |
| :48-50 | a check is a backstop, never stricter than the brand | covered | invariant-held-by-the-database | |
| :50-53 | constraint names | project fact | kernel/CLAUDE.md (PF1) | the doc's list is short: the code also has `_unique`, `_fk`, and Drizzle's default `_fkey` (migration grep) |
| :54-56 | one active record per parent: a partial unique index | covered | invariant-held-by-the-database | |
| :57-59 | a descending index states its null order | new rule | N1 | worth C; see Q1 |
| :60-61 | a child dies with its parent: cascade | covered | invariant-held-by-the-database | |
| :61-63 | a row a limit sums takes no delete action | widen | invariant-held-by-the-database (W2) | code: `llm_usages_user_id_users_id_fkey` has no action |
| :63-65 | a reference to a sibling of the same parent is a key over the pair | widen | invariant-held-by-the-database (W1) | `runs_user_message_id_chat_id_fk` |
| :65-66 | the cascade never reaches object storage; the flow deletes the bytes | covered | flow-commits-whole-or-writes-nothing (Applicability) | |
| :67-73 | a child stores its owner, held by a pair key; a read filters the row by owner | covered | invariant-held-by-the-database + one-entry-unit-per-actor-and-aggregate + service-where-is-model-values | combination of three |
| :74-76 | a link lives in one foreign key, never an array beside it | widen | implied-value-is-stored (W3) | today that rule would ask to store a record's child ids as a column; record-written-by-its-producer says the opposite (§5, D1) |
| :80-82 | entity in the data layer's types, beside `<Name>EntityWhere`/`Set` | human only | — | naming the code shows |
| :82-84, :120-123 | an insert takes the table's whole row, so a missing column fails typecheck | widen | repository-question-is-a-where (W4) | |
| :84-92 | one shape, one level deep | covered | repository-question-is-a-where | |
| :94-97 | a read's shape mapped to the entity by a static in the entity file | project fact | application/CLAUDE.md (PF6) | basis-tests §3 fact 12 already lists it |
| :99-109 | the model is its row's codec; rows coded through one codec; variants | covered | stored-record-declared-once + storage-crossed-in-one-place + effect-model-variants + absence-spelled-by-its-kind | `RowCodec` is basis-tests fact 17 |
| :111-116 | the example's lone `flatMap` on a `yield*` | cut | — | merged.md:591 (A17) replaces it |
| :118-119 | a second stored form brings a mapper of its own | widen | storage-crossed-in-one-place (W6) | |
| :123-125 | a value already in the data layer's types is written with no codec | covered | storage-crossed-in-one-place (Applicability: "through a model") | |
| :126-127 | a `jsonb` column's shape declared beside the table | covered | `kernel/CLAUDE.md:27-30` | |
| :131-136 | relations declared once; the client built with them | human only | — | |
| :134-135 | a relation joins "on their equality only" | cut | — | false: `relations.ts:1702` (`OneConfig.where`) |
| :143-147 | one level of `with`, never nested; nested fields never written | covered | repository-question-is-a-where + effect-model-variants (`FieldOnly(['select'])`) | |
| :145-148 | a `one` relation over many rows is ordered by the read | widen | repository-question-is-a-where (W5) | a wrong pick is a wrong state, not a slow query |
| :148-150 | a relational query's `where` is the filter object, never a condition on the table constant | covered | drizzle-where-is-its-filter | the alias is the why (`dialect.ts:794`) |
| :154-158 | a repository is a `Layer` in `.repository.ts` | human only | — | covered as naming by name-carries-its-role |
| :159-160 | a service calls its repository directly, no port | covered | no-interface-before-a-second-implementation + one-owner-per-record | |
| :160-163 | rows of several tables: a method each, one transaction in the service | covered | write-opens-no-transaction | |
| :163-164 | every method ends with `DbQuery.orDie` | human only | — | 6 of 6 repositories (`git grep -c "DbQuery.orDie" -- '*.repository.ts'`) |
| :166-170 | a mapping failure dies as `SchemaError` | covered | error-channel-holds-what-callers-settle | |
| :172-186 | a service's where of model values; absent key; a literal, never a record | covered | service-where-is-model-values + absence-spelled-by-its-kind | `Where.encode`, `WhereValue`, `SetRequired` are basis-tests fact 18 |
| :182-184 | the encoder's mapping, without `DateTime` → `Date` | cut | — | stale: `kernel/data/data-where.ts:37-44`, `where.md:34` (verify-kn-data §1) |
| :187-189 | a read by either of two keys takes a where per key | covered | repository-question-is-a-where (Applicability) | |
| :189 | Drizzle's operators in one function only | covered | storage-crossed-in-one-place | |
| :190-192 | `undefined` refused by the compiler, an empty where by the key | human only | — | the checks print it |
| :194-201 | relational query vs core builder: which read takes which | project fact | application/CLAUDE.md (PF5) | missed by verify-kn-data |
| :196-198 | the caller's order is the read's only option | covered | repository-question-is-a-where ("an order … never changes its return type") | `SelectOptionsOf` is fact 18 |
| :201-205 | `findFirst`; `Option.fromUndefinedOr`; `Arr.head` | covered | effect-module-for-the-shape | |
| :205-206 | a relation filter renders `exists (…)` | human only | — | |
| :208-211 | a write takes a set and a keyed where; another read field takes its own where | covered | write-names-its-rows + repository-question-is-a-where | |
| :212-217 | the columns an update writes, listed once as `setColumns` | project fact | application/CLAUDE.md (PF6) | a second list of the model's update fields; the data layer may not import the model, so the copy is forced and no test compares them |
| :218-225 | `Keyed`, `DbFilter.encode`; an empty filter matches no row | covered | drizzle-where-is-its-filter + write-names-its-rows | names: fact 18 |
| :226-227 | a null column matched by `{ isNull: true }` | covered | storage-crossed-in-one-place (one encoder maps none) | Drizzle fact checked above |
| :231-235 | a guard in the statement; the caller checks first; a refused or missed write dies | covered | concurrent-rule-is-a-guard-in-the-write + write-names-its-rows | the `RETURNING` mechanism is code |
| :237-244 | worked case: insert under the partial index | human only | — | why, with this app's names |
| :245-255 | worked case: update under a status | human only | — | method-applies-its-own-rules holds the requirement |
| :256-260 | a message is never changed | human only | — | a domain decision the code shows (no `update`) |
| :261-266 | a count per owner: checked first, overshoot accepted | covered | concurrent-rule-is-a-guard-in-the-write (Applicability) | stated by two more basis rules (§5, D4) |
| :267-274 | only changed fields under the same where; `RequireAtLeastOne` | covered | update-writes-only-what-it-changes + concurrent-rule-is-a-guard-in-the-write | `RequireAtLeastOne` is held by typecheck |
| :274-276 | a write sends no column it left as read | covered | update-writes-only-what-it-changes | |
| :278-282 | a delete is one statement over the cascade, owner required | covered | invariant-held-by-the-database + service-where-is-model-values + not-found-is-a-value-below-its-reader | |
| :286-289 | one module's writes commit together; a use case opens none | covered | flow-commits-whole-or-writes-nothing + cross-module-flow-has-one-orchestrator | |
| :289-297 | `Transaction`'s `run`, piped or as the last argument | project fact | application/CLAUDE.md (PF7) | basis-tests fact 19, design-roles W2 |
| :293-295 | a `run` in a `run` is a savepoint | human only | — | |
| :298-300 | the language model's calls end before the transaction | covered | flow-commits-whole-or-writes-nothing (Applicability) | |
| :300-302 | no repository takes a transaction parameter | human only | — | the library's fiber context |
| :302-303 | no lock in the process | covered | concurrent-rule-is-a-guard-in-the-write | |
| :303-305 | object storage outside; bytes before the row | covered | flow-commits-whole-or-writes-nothing (Applicability) | |
| :305-306 | queue sends follow the commit | covered | fact-sent-after-its-commit | |
| :308-325 | a Run's life | human only | — | |
| :329-337 | why a Run gets stuck | human only | — | |
| :337-338 | no sweep by age | covered | fact-sent-after-its-commit ("never … a sweep by age") | |
| :342-344 | a queue message is an event, no table holds it | covered | delivery-is-safe-to-repeat + `kernel/CLAUDE.md:31-32` | |
| :346-348 | the send encodes by schema with its `_tag` | human only | — | |
| :348-350 | "A `Messager`, or the use case over it, sends" | cut | — | the clause merged A3 deletes (merged.md:577); the order is fact-sent-after-its-commit |
| :350-351 | a failed transaction responds 500 | human only | — | |
| :352-358 | a refused send fails a waited Run; a notification only logs | covered | started-work-always-ends | |
| :362-364 | the schema changes only by generated, committed migrations | project fact | kernel/CLAUDE.md (PF2) | the guide's path: library-facts-from-the-pinned-version + fact 16 |
| :366-369 | `make migration NAME=`, `make migration-check` | project fact | kernel/CLAUDE.md (PF2) | one line with :362 |
| :371-374 | the check is soft locally, strict in CI | human only | — | |
| :375-376 | commit `migration.sql` with `snapshot.json` | project fact | kernel/CLAUDE.md (PF2) | |
| :377-383 | one `init` until a deployed database holds data | project fact | kernel/CLAUDE.md (PF3) | |
| :383-384 | after that, a committed migration is never edited | widen | deployed-contract-renamed-by-migration (W10) | |
| :385-389 | no app migrates at startup; the stack applies at deploy | project fact | kernel/CLAUDE.md (PF4) | missed by verify-kn-data |
| :390-391 | Biome skips the migrations | human only | — | configuration holds it |
| :395-405 | the local database | human only | — | pool lifetimes: disposable-resource-in-the-scope-that-closes-it |
| :409-410 | a repository's e2e on `DatabaseClientTest` | project fact | application/CLAUDE.md (PF8) | basis-tests fact 10 |
| :410-412 | an entity's e2e checks only what the schema refuses | covered | backend-behaviour-proven-on-the-backend + test-checks-a-requirement | `flipSqlError` in PF8 |
| :412-415 | each guard and cascade has its case in a repository suite | widen | backend-behaviour-proven-on-the-backend (W7) | also unit-test-doubles-only-its-boundaries |
| :415-417 | where the suites live | human only | — | a pointer |

### aws.md (49)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :1-9 | the map | human only | — | |
| :13-32 | one stack, stages, modes, floci, the stage tables | human only | — | the tables' form is variation-by-a-closed-key-is-a-total-table |
| :34-38 | a Lambda's init runs at the plan; bindings make env and IAM | covered | alchemy-stack-value-not-read-at-plan + `runtime/CLAUDE.md:15-20` | |
| :38-46 | a pool per invocation, none kept frozen | covered | disposable-resource-in-the-scope-that-closes-it | |
| :46-55 | wait, CA bundle, `SCHEMA_VERSION`, VPC | human only | — | |
| :57-60 | the api is a `Function`, not a `WebFunction` | covered | workaround-is-labelled | held at `runtime/apps/api.app.ts:64-65` |
| :60-63 | `runAsRequestRoot`; "fixed by #4092 in a later release" | covered | workaround-is-labelled | held at `api.app.ts:40`; the history is the doc's |
| :63-65 | a URL taken one way only | covered | `runtime/CLAUDE.md:19-20` | |
| :65-66 | resources named after stack and stage | covered | `runtime/CLAUDE.md:30-33` | |
| :68-85 | Router, web, one `apiRoute`, no Router on floci | covered | one-source-per-fact + workaround-is-labelled (`apps/web/vite.config.ts:56`) | rest is map |
| :87-93 | the dev watcher; the apps loaded in `stack` mode alone | covered | `runtime/CLAUDE.md:8-14` | |
| :95-104 | `.alchemy/app.env` | human only | — | its certificate line is a `WORKAROUND` at `kernel/data/database.client.ts:42` |
| :106-113 | what each mode declares | human only | — | |
| :115-124 | one class, two host layers | covered | layers-are-statics-of-their-service + `apps/CLAUDE.md:8-13` | |
| :126-133 | process against Lambda | human only | — | the URL endpoint is a `WORKAROUND` (`message-queue.ts:94`) |
| :135-140 | the failure path; e2e owns its queue and database | covered | case-owns-its-environment | |
| :142-151 | state stores; drift repair; never `ALCHEMY_FLOCI_IMAGE` | covered | `runtime/CLAUDE.md:21-24` | |
| :153-156 | the targets | human only | — | `make help` |
| :158-160 | no credential through configuration; no password in a Lambda's env | covered | alchemy-stack-value-not-read-at-plan + setting-read-by-who-knows-it | |
| :160-166 | a `Config` read at the plan becomes a secret env | covered | alchemy-stack-value-not-read-at-plan | `Platform.ts:609-634` (workflow basis) |
| :166-171 | a `Redacted` value is plain in the state without `stateEncryption` | human only | — | a recorded risk, no requirement |
| :173-182 | when the stand fails | human only | — | runbook |
| :186-190 | resources named for their role | covered | `runtime/CLAUDE.md:6,30-33` | |
| :192-199 | one queue template; worker timeout a minute below visibility | human only | — | the template holds it |
| :199-201 | a renamed queue deletes the old pair with its messages | covered | deployed-contract-renamed-by-migration + `runtime/CLAUDE.md:33` | |
| :203-205 | a test creates its own queue or bucket | covered | case-owns-its-environment | |
| :209-210 | a bucket aborts incomplete multipart uploads | widen | disposable-resource-in-the-scope-that-closes-it (W8) | no bucket exists today (aws.md:187-188); see Q2 |
| :209-212, :221 | how to add a bucket | human only | — | naming in `runtime/CLAUDE.md:6` |
| :213-220 | how to add a queue message | covered | `apps/CLAUDE.md:5` + `application/CLAUDE.md:28` + name-carries-its-role | typecheck then asks for the handler |
| :225-233 | files: bytes before the row | covered | flow-commits-whole-or-writes-nothing | |
| :235-238 | an upload streams; a failed one is aborted | covered | disposable-resource-in-the-scope-that-closes-it | |
| :239-246 | disposition, presign, signed host | human only | — | |
| :250-258 | one message, one queue; a queue is a class | project fact | apps/CLAUDE.md (PF9) | design-roles §4 (H3) also lists it |
| :260-263 | nothing read by a string | human only | — | tsc refuses (:302-305) |
| :265-271 | the send is the queue's service; a host provides one per queue | covered | service-only-for-what-the-context-gives + `application/CLAUDE.md:20-24` | |
| :272-278 | a handler settles or dies; `batchItemFailures` | covered | effect-delivery-tail-ends-by-tag + transport-stays-in-the-handler | |
| :279-286 | run and create | human only | — | |
| :294-305 | `QUEUE_URLS`; placement; Biome and tsc refusals | human only | — | the checks print it |
| :307-319 | a worker Lambda per queue, `batchSize: 1` | human only | — | the template holds it |
| :319-328 | the process's poll | human only | — | |
| :329-336 | the handler reads the record, skips settled work, ends its own | covered | delivery-is-safe-to-repeat + started-work-always-ends + transport-stays-in-the-handler | |
| :337-340 | at-least-once; a live Run failed, accepted | covered | started-work-always-ends | |
| :341-346 | a failed record returns; logged once | covered | effect-delivery-tail-ends-by-tag + log-recover-annotate-apart | |
| :346-348 | "the cap Alchemy beta.88 puts …, below AWS's 1,800 s" | cut | — | `Function.ts:437`, `InvocationDeadline.ts:138`: 900 s is Lambda's maximum |
| :348-350 | `maxReceiveCount` 3; a late delivery skips | human only | — | |
| :351-353 | nothing consumes a dead-letter queue | human only | — | |
| :355 | the queue's consumers' suite needs no SQS | covered | unit-test-doubles-only-its-boundaries | |
| :359-365 | e2e: its own bucket and queue, gone with the test | covered | case-owns-its-environment + disposable-resource-in-the-scope-that-closes-it | names: basis-tests fact 10 |
| :367-369 | lifecycle rule and part size unseen on floci | human only | — | |

### ai.md (24)

| source line | what it binds | fate | against which basis rule or CLAUDE.md | note |
|---|---|---|---|---|
| :1-18 | the map; the suite over a fake `HttpClient` | human only | — | the fake: double-is-the-plainest-for-its-job item 1 |
| :20-22 | every module unstable: check the vendored source, reread after an upgrade | covered | library-facts-from-the-pinned-version | |
| :35-39 | prompts as `system`; a prompt asking for reasoning invites a refusal | human only | — | vendor behaviour, not checkable in `repos/` |
| :40-46 | two user messages folded; U+0000 dropped; blank refused | covered | invariant-lives-in-the-schema | the fold is unverified |
| :47-51 | the title's schema checks not sent; the decode enforces them | covered | invariant-lives-in-the-schema | |
| :55-80 | the context and its cut | human only | — | |
| :81-87 | the summary's transcript as one user message | human only | — | the why of code |
| :89-95 | the calls before any transaction; one short write | covered | flow-commits-whole-or-writes-nothing | |
| :97-99 | the e2e's scripted assistant | human only | — | |
| :103-107 | settings per purpose | human only | — | |
| :109-111 | the title's model must accept `thinking: disabled` | human only | — | held by the comment at `apps/workers/workers.layer.ts:31-33` (verify-kn-data) |
| :112-113 | no `temperature` | human only | — | |
| :114-116 | "10 minutes", "`AnthropicClient.layer`" | cut | — | stale: `kernel/llm/llm.client.ts:35-44` calls `make`; `workers.layer.ts:35-36` gives 300 s on Lambda |
| :120-127 | a billed call pipes `billTo` over the call, retries included; without it, unmetered | project fact | application/CLAUDE.md (PF10) | missed by verify-kn-data; default recorder records nothing (`kernel/llm/llm-request-usage.ts:27-29`) |
| :128-131 | the client records per request; a streamed message dies | human only | — | |
| :132-142 | the meter prices; defaults with a warning; the nearest `billTo` wins | covered | business-rule-is-pure + service-named-by-its-role (`Meter` row) | |
| :143-153 | prices in place; `make llm-prices` | human only | — | |
| :157-168 | which failures are asked again | covered | policy-is-parts-and-a-preset | the numbers are code |
| :160 | a queue message is never retried | human only | — | |
| :170-172 | the cause kept for operators, omitted on the wire | covered | failed-record-keeps-its-text | |
| :176-180 | the finish reason after the retries | human only | — | |
| :184-196 | prompt caching | human only | — | vendor facts, unverified |
| :200-204 | `Chat`, `Model`, `ResponseIdTracker`, `AnthropicConfig` left out on purpose | project fact | application/CLAUDE.md (PF11) | missed by verify-kn-data; see D6 |
| :203-204 | "set once, on `AnthropicClient.layer`" | cut | — | stale, as :114-116 |

## 2. Drafted clauses (widen)

- **W1 · invariant-held-by-the-database, Requirement**, the pair item becomes: "a reference that
  must stay inside one parent (an owner copied from the parent, a child naming a sibling of the
  same parent): a foreign key over the pair (`(order_id, customer_id)` → `orders (id,
  customer_id)`)." From database.md:63-73.
- **W2 · invariant-held-by-the-database, Applicability**, add: "A child row that a running total
  sums (a usage a quota counts) takes a key with no delete action: its parent's delete is then
  refused, where a cascade would drop the rows and reset the total." From database.md:61-63.
- **W3 · implied-value-is-stored, Applicability**, add: "A link to other rows (the ids of a
  record's children) is no implied value: the child's foreign key holds it, and no column or array
  copies it, as no constraint can hold a key on an array's elements." From database.md:74-76.
- **W4 · repository-question-is-a-where, Requirement**, add: "an insert takes the table's whole row
  type, never a partial one, so a column a write leaves out fails the type check." From
  database.md:82-84, 120-123.
- **W5 · repository-question-is-a-where, Applicability**, add: "a related record picked from several
  rows (a record's newest child) states its order in the read, as a single-row relation over many
  rows returns whichever row the database meets first." From database.md:145-148.
- **W6 · storage-crossed-in-one-place, Applicability**, add: "A model stored in a second form
  (another table) crosses to it through a function of its own for that form; the model's own codec
  stays the row of its one table." From database.md:118-119.
- **W7 · backend-behaviour-proven-on-the-backend, Requirement**, add: "Each constraint the schema
  adds (a check, a unique or partial index, a foreign key's delete action) has its case there,
  entered at the code that writes the rows." From database.md:412-415.
- **W8 · disposable-resource-in-the-scope-that-closes-it, Applicability**, add: "A resource a store
  keeps open past a crashed process (an incomplete multipart upload) also gets the store's own
  expiry (a bucket rule that aborts incomplete uploads), as no finalizer of that process runs."
  From aws.md:209-210, 235-238.
- **W9 · one-source-per-fact, Applicability**, add: "A storage constraint that backs a model's rule
  is no copy: it may be looser than the model's and needs no comparing test. A closed set of
  values declared on both sides is a copy." From database.md:37-50.
- **W10 · deployed-contract-renamed-by-migration, Applicability**, add: "A schema migration that a
  deployed database has applied is such a contract: it is never edited, and a change is a new
  migration." From database.md:383-384.

## 3. Drafted rule (new)

### drizzle-descending-index-states-its-null-order
- **Layer:** idiom (Drizzle ORM v1 on Postgres)
- **Subject:** an index declared for a query that sorts a column in descending order.
- **Requirement:** the column is `.desc().nullsFirst()`, the order Postgres's `ORDER BY … DESC`
  sorts in, never `.desc()` alone.
- **Applicability:** Drizzle v1 indexes over Postgres. An index for an ascending order needs
  nothing, as both defaults agree there. An index for a query that states `NULLS LAST` takes
  `.desc()` alone.
- **Purpose:** Drizzle's `desc()` keeps its nulls-last default, and drizzle-kit renders `DESC
  NULLS LAST`, an order that `ORDER BY … DESC` does not ask for.

From database.md:57-59. **Why no combination yields it:** no basis rule speaks of an index's
declaration; it is a library default, checked at `common.ts:551-569` and `drizzle.ts:551-554`.
**Unverified:** that Postgres then skips the index for the sort; Postgres was not run here (the
`postgres` MCP server failed to connect).

## 4. Project facts, as the lines would stand

- **PF1 · kernel/CLAUDE.md:** "A constraint the schema names is `<table>_<columns>_<kind>`:
  `_check`, `_unique`, `_fk` for a key over a pair, `_index`, and `_<predicate>_index` for a
  partial one (`runs_chat_id_active_index`); a one-column foreign key keeps Drizzle's default
  name."
- **PF2 · kernel/CLAUDE.md:** "The schema changes only through `make migration NAME=<name>`, which
  drizzle-kit generates from the table files; its `migration.sql` and `snapshot.json` are
  committed together, and no SQL is written by hand."
- **PF3 · kernel/CLAUDE.md:** "Until a deployed database holds data, the migrations stay one
  `init`: a table change deletes `kernel/data/migrations/` and runs `make migration NAME=init`
  again (never a second migration or `--hints`), and a local database rebuilds by
  `make reset && make app-start`."
- **PF4 · kernel/CLAUDE.md:** "No app migrates at startup: the stack's database applies the
  migrations at each deploy, and the e2e setup applies them to its template database."
- **PF5 · application/CLAUDE.md:** "A repository reads through Drizzle's relational query
  (`db.query.<table>`) when it nests or filters on a relation or takes its order from its caller,
  and through the core builder otherwise; every write is the core builder's."
- **PF6 · application/CLAUDE.md:** "An entity file's shaping values are statics of
  `<Name>Statement`: `setColumns`, the columns an update writes, and `buildEntity`, where a read's
  shape is not the entity's." (Already basis-tests fact 12.)
- **PF7 · application/CLAUDE.md:** "A transaction opens only through `Transaction`'s `run`, piped on
  the writes or given as the `Effect.fn`'s last argument." (Already basis-tests fact 19.)
- **PF8 · application/CLAUDE.md:** "A repository's e2e runs on `DatabaseClientTest`; an entity's
  e2e checks only what the schema refuses, reading the refused `SqlError` with `flipSqlError`."
- **PF9 · apps/CLAUDE.md:** "One queue per queue message, declared as its `MessageQueue.Class`."
  (design-roles §4 adds that another module's listener runs inside that queue's one handler.)
- **PF10 · application/CLAUDE.md:** "Every call to the assistant that the provider bills pipes
  `UserLlmUsageMeter.billTo({ userId, purpose })` over the whole call, retries included, and a call
  nested in another pipes its own: without it the request is recorded nowhere and no limit counts
  it."
- **PF11 · application/CLAUDE.md:** "The assistant holds one `LanguageModel` per purpose and
  rebuilds each request from the database: `effect/ai`'s `Chat`, `Model`, `ResponseIdTracker` and
  `AnthropicConfig` are left out on purpose."

Size: `kernel/CLAUDE.md` is 32 lines and would take about 9 more; `application/CLAUDE.md` is 28
and would take about 14 more. Both pass the 40-line limit of today's `size-limits`
(`instruction-file-within-its-limit` in the workflow basis). PF6 and PF7 are what the code shows
consistently and are the first to drop (Q4).

## 5. Defects of the basis this source shows

- **D1 · implied-value-is-stored asks for what record-written-by-its-producer forbids.** A
  message's Runs are a value other rows imply, so the rule as written asks for a column; the doc
  (database.md:74-76) and the code (`messages` keeps no list) say never. W3 settles it.
- **D2 · one-source-per-fact's compared-copy clause meets the data layer's deliberate copies.**
  `RunStatus` (`application/core/chat/domain/run/run.model.ts:11`) and `runStatuses`
  (`kernel/data/chat/run.table.ts:40`) are one set with no test comparing them; only
  `activeRunStatuses` has one (`run-store.service.test.ts:78`). A check (`chats_title_check`) is
  looser than its brand by design (database.md:48-50), so the clause cannot mean it. W9 settles it,
  and the missing enum test becomes a `Later` line (Q3).
- **D3 · invariant-held-by-the-database knows only the cascade.** The code has two keys with no
  delete action (`llm_usages_user_id_users_id_fkey`, `chats_user_id_users_id_fkey`); the doc
  explains the first (database.md:61-63). W2.
- **D4 · one requirement in three rules.** The owner-wide count "checked first, overshoot
  accepted" sits in invariant-held-by-the-database (Applicability), concurrent-rule-is-a-guard-in-the-write
  (Applicability) and flow-commits-whole-or-writes-nothing (Applicability, where it reads). The
  cross-group pass should keep one.
- **D5 · basis-tests fact 13 rests on an incomplete source.** It says names follow
  `<table>_<columns>_<kind>` "as database.md says"; the doc lists only check and index, and the
  migration also holds `_unique`, `_fk` and Drizzle's `_fkey` (PF1 lists them).
- **D6 · effect-module-for-the-shape would flag the assistant's own history.** Its Subject is open
  ("a purpose that a module of Effect names"), and `effect/ai` has a `Chat` module; the decision to
  leave it out (ai.md:200-204) lives in no instruction. PF11 settles it.
- **D7 · design-roles §4 homes point into the docs.** Its W3 line cites `aws.md:267` and W4 cites
  `database.md#guards`. Under the owner's word those bind nobody; the W4 mechanism
  (`RETURNING`, `DbQuery.orDie`) is what the code shows 6 of 6, so this file gives it human only.
- **D8 · the source facts the basis quotes from these docs are partly stale:** database.md:184
  (no `DateTime`), :349 (A3), :111-116 (A17), :134 (a relation takes a `where`); aws.md:347
  (900 s is Lambda's own maximum); ai.md:114-116, :204. Each is a `cut` row above.

## 6. Questions for the owner

1. The descending index's null order (database.md:57-59) is one site in the code and a cost in
   speed, not in data. Recommendation: keep it as the one Drizzle idiom of §3. Keep it?
2. The multipart-upload backstop (aws.md:209-210) binds a bucket no stack declares today.
   Recommendation: widen `disposable-resource-in-the-scope-that-closes-it` (W8), as the pattern is
   any store's; the other option is one line in `runtime/CLAUDE.md`. Widen?
3. A closed set declared in both the table and the model (`RunStatus`, `runStatuses`) has no
   comparing test. Recommendation: W9 as drafted, and the missing test a `Later` line for the
   code branch. Agreed?
4. `application/CLAUDE.md` and `kernel/CLAUDE.md` would pass 40 lines. Recommendation: drop PF6 and
   PF7 (the code shows both consistently), and move PF1-PF4 to a `kernel/data/CLAUDE.md` loaded on
   the tables and migrations. Do that?

## Unverified

- Whether Postgres skips a `DESC NULLS LAST` index for `ORDER BY … DESC` on a non-null column: not
  run.
- Drizzle's `null` in a filter: read as `Object.entries(null)`, not run.
- `@effect/ai-anthropic` folding two user messages (ai.md:42-44), the prompt-refusal and caching
  facts (ai.md:38-39, 184-196): not checkable in `repos/`.
- The fate counts are mine; a unit's grain (one row per binding sentence or group) is a reading.
