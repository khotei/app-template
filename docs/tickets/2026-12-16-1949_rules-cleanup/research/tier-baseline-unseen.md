# Baseline: today's rules on the 25 unseen units

Lab `rules-cleanup`, L1. Researcher, 2026-12-17. Tree `/Users/v/lab/app-template` at `8ca23fe4ea`
(`docs/rules-cleanup`), read-only; this file is the only write.

## Answer

**Today's rules, read as a Rules reviewer reads them, leave 4 of the 25 units clean** (U5, U9,
U15, U18). The 25 units draw **24 false findings and 31 two-way readings**, beside **11 true
findings**; **7 recorded defects or verified inconsistencies** inside the units draw no finding.
For comparison, the consolidated set's round 3 on the same units: 6 clean, 14 false, 10 two-way
(plus 4 term/duplicate/lost), 6 true, 9 missed (`check-code-unseen-r3.md:17-20`).

The bulk is form: of the 55 false or two-way findings, 47 are on a rule whose break costs reading
only (a blank line, `as const`, a name's verb, a comment's form, a test body's shape, a helper's
place). Eight touch the structure or the data (a repository over two tables, a read with no
where, a where with no key, a foreign key with no delete action, a row coded by hand, a contract's
operation name, a schema defined twice).

## Method

- Units: the 25 of `check-code-unseen-r3.md:40-64`; U8 includes `chat.events.ts` as there.
- Per unit: `make -C /Users/v/lab/app-template review-rules PATHS="<path>"` (each output kept in
  `scratchpad/audit/rr/U<n>.txt`), then every rule file it printed read whole from
  `.claude/rules/`; nothing under `docs/knowledge/` and no consolidated rule. The two commit
  rules it prints bind no code and drew nothing. `CLAUDE.md` files the harness injected while
  reading (`packages/CLAUDE.md`) were not used, as the brief limits the reviewer to rule files.
- Rules loaded per unit: **34.3 rule files, 1,975 lines on average** (24 files / 1,364 lines for
  `s3.client.ts` up to 40 files / 2,284 lines for a facade service), from
  `cat $(make review-rules …) | wc -l` per unit.
- Classes. **TRUE**: the spot is `real: true` in `research/code-sweep.json` (numbered from 0, as
  the earlier rounds do) or a roadmap line records it. **FALSE**: the rule's text flags it, nothing
  in the text admits it, and neither source records it. **TWO-WAY**: a second line of today's
  rules, or the rule's own wording, gives a careful reviewer a reading under which the code
  passes. **MISSED**: a `real: true` spot where the unit holds the departing form, or a roadmap
  line naming a line of the unit as a defect, that no rule I held flags.
- Tier tag (the hypothesis, not applied to the counts): **S** a break that costs a bug, data,
  security, a contract or the structure; **F** reading and consistency only.

## 1. The units

| # | Unit | True | False | Two-way | Clean |
|---|---|---|---|---|---|
| U1 | `application/generic/user/services/facade/user-store.service.ts` | 1 | 2 | 3 | no |
| U2 | `application/supporting/usage/services/facade/llm-price-refresher.service.ts` | 2 | 1 | 0 | no |
| U3 | `application/core/chat/services/chat/chat-context-builder/chat-context-builder.service.ts` | 2 | 1 | 2 | no |
| U4 | `application/supporting/usage/domain/llm-price/llm-price-policy.ts` | 0 | 0 | 3 | no |
| U5 | `application/core/chat/domain/run/run-state.ts` | 0 | 0 | 0 | **yes** |
| U6 | `apps/api/chat/chat.mapper.ts` | 0 | 0 | 1 | no |
| U7 | `apps/rest-api/chat/chat.http.ts` | 0 | 1 | 2 | no |
| U8 | `application/core/chat/queues/chat.queues.ts` (+ `chat.events.ts`) | 0 | 1 | 1 | no |
| U9 | `application/core/chat/domain/run-limit/run-limit.model.ts` | 0 | 0 | 0 | **yes** |
| U10 | `application/generic/user/domain/user/user.model.ts` | 0 | 1 | 0 | no |
| U11 | `application/generic/user/data/user.repository.ts` | 0 | 0 | 2 | no |
| U12 | `application/supporting/usage/data/llm-price.repository.ts` | 0 | 0 | 1 | no |
| U13 | `application/supporting/usage/data/llm-usage.entity.ts` | 0 | 2 | 0 | no |
| U14 | `apps/workers/workers.main.ts` | 0 | 1 | 2 | no |
| U15 | `application/core/chat/__tests__/testing/chat.test-layer.ts` | 0 | 0 | 0 | **yes** |
| U16 | `packages/aws/s3/s3.client.ts` | 0 | 2 | 6 | no |
| U17 | `kernel/data/chat/chat.table.ts` | 0 | 0 | 2 | no |
| U18 | `application/supporting/usage/__tests__/domain/llm-price/llm-price-policy.test.ts` | 1 | 0 | 0 | **yes** |
| U19 | `application/core/chat/__tests__/services/chat/chat-aggregator.service.test.ts` | 1 | 2 | 3 | no |
| U20 | `application/generic/user/__e2e__/data/user.repository.e2e.ts` | 0 | 2 | 0 | no |
| U21 | `kernel/data/__e2e__/chat/run.entity.e2e.ts` | 2 | 2 | 0 | no |
| U22 | `apps/api/__tests__/identity/identity.handler.test.ts` | 1 | 2 | 1 | no |
| U23 | `runtime/apps/api.app.ts` | 1 | 3 | 0 | no |
| U24 | `scripts/stage/deploy-app.command.ts` | 0 | 1 | 0 | no |
| U25 | `apps/web/app/main.ts` | 0 | 0 | 2 | no |
| | **Total** | **11** | **24** | **31** | **4** |

## 2. Every finding

Rule names are `<file> › <block>` under `.claude/rules/`. Paths are relative to the tree.

### U1 `user-store.service.ts`
- **TRUE · S** · `design/module-entries.md › entry-exports-the-services-others-call` (with
  `modules.md › layer-folders-by-entry-and-model`: `facade/` holds what the entry exports) ·
  `:22` · a generic module's `<Model>Store` is published; the rule allows it for a supporting
  module only. Recorded: `docs/knowledge/roadmap.md:917-918`.
- **FALSE · F** · `design/naming-symbols.md › method-argument-types-from-the-model` · `:11-14,28` ·
  `create(credential: UserCredential)`: a type of its own, not named `<Model><Method>`
  (`UserCreate`). Sweep #28 `real: false`.
- **TWO-WAY · F** · same rule + `drizzle/where.md › service-where-is-model-values` · `:17-19` ·
  `UserWhere { credentials: UserCredential }` is no `Pick` of `User` and no model value; "only what
  neither gives is a type of its own" admits it (sweep #28: a relation, no Pick can build it).
- **FALSE · F** · `effect/failures.md › not-found-is-a-value-below-its-reader` · `:38` ·
  `new UserNotFoundError()` carries no key; the reason (the key is a secret's hash) is in
  `user.model.ts:11`, which no rule admits.
- **TWO-WAY · S** · `drizzle/row-codec.md › rows-through-row-codec` (and `effect/style.md ›
  builder-for-a-rule-of-its-own`, "one `Struct.pick`") · `:46` · the credential row is built by
  hand, `{ ...credential, userId: set.id }`; the rule's statics "take the model", and a credential
  has none.
- **TWO-WAY · F** · `effect/style.md › generator-stays-flat` (paragraphs) · `:45-47` · the result
  `return new User(set)` follows the writes with no blank line; which lines form "the writes" and
  "the result" is a judgement.

### U2 `llm-price-refresher.service.ts`
- **TRUE · S** · `effect/layers.md › layer-provides-its-dependencies` (Applicability: what
  `adapters/` declares and a client stay open) · `:55` · `layer` closes `LlmPricePageClient.layer`.
  Recorded: `roadmap.md:1044-1047`.
- **TRUE · S** · `effect/errors-and-logs.md › failures-in-one-tail` · `:44` ·
  `prices.update(update).pipe(Effect.orDie)` settles mid-flow and would kill any typed error a
  later change adds. Recorded: `roadmap.md:1036-1039`.
- **FALSE · F** · `effect/style.md › generator-stays-flat` ("a body of at most three statements
  stays unbroken") · `:35-37` · two statements split by a blank line.

### U3 `chat-context-builder.service.ts`
- **TRUE · S** · `design/layering.md › port-speaks-the-domain` · `:15,40` · `summarise` declares
  `ChatAssistantError`, the kernel client's `LlmError`. Recorded for the replier and the title
  generator at `roadmap.md:1102-1104`; reading this service as the same defect is mine, as in r3.
- **TRUE · F** · `design/naming-symbols.md › method-argument-types-from-the-model` · `:18` ·
  `ContextChatWhere` is neither `<Model>Where` nor `<Model><Method>`. Recorded:
  `roadmap.md:893-899`.
- **TWO-WAY · F** · `design/comments.md › comment-says-why` · `:50` · a `//` line on a
  declaration says what the helper returns: "never what" flags it; the form list gives a
  declaration a TSDoc, and "the sentence of 6" is a doc's what.
- **FALSE · F** · `effect/style.md › generator-stays-flat` (≤ 3 statements unbroken) · `:64-67` ·
  `getMessages`, three statements, split before `return`.
- **TWO-WAY · F** · same rule (paragraphs) · `:74-96` · reads, split and guard run together, and
  the assistant's call and the result too.

### U4 `llm-price-policy.ts`
- **TWO-WAY · F** · `design/naming-symbols.md › class-fixed-value-is-a-static` against
  `design/naming-groups.md` Applicability ("a helper one flow uses stays unexported beside it") and
  `effect/composing.md › step-used-once-stays-in-its-flow` · `:7-9` · `isSamePrice`, read once by
  `LlmPricePolicy` alone: a static, a module helper, or inline, by which rule is read first.
- **TWO-WAY · F** · `drizzle/model-rules.md › rules-in-groups-beside-the-model` · `:17` · `diff` is
  neither a check (`ensure`/`is`) nor a move; the list of group kinds does not say where a
  comparison sits.
- **TWO-WAY · F** · `effect/core.md › module-named-for-the-value-or-the-purpose` (purpose: "not
  written again") · `:23,25` · `Arr.filter(… !Arr.some(… isSamePrice …))` is what
  `Arr.differenceWith` names, `Arr.some` with an equivalence what `Arr.containsWith` names; the
  code already uses `Arr`.

### U5 `run-state.ts` — none.

### U6 `chat.mapper.ts`
- **TWO-WAY · F** · `effect/style.md › builder-for-a-rule-of-its-own` ("spreads what it copies as
  one `Pick`") · `:8` · `...chat` spreads the whole model.

### U7 `chat.http.ts`
- **TWO-WAY · S** (a generated client's method name) · `design/naming-verbs.md ›
  verb-marks-the-kind-of-work` / `role-has-its-verbs` · `:44` · `listMessages` reads one chat's
  messages (`list` takes no where; a Controller's child read is `get<Child>s`); whether an
  endpoint's name is "a function's name" the rules do not say.
- **TWO-WAY · F** · `design/naming-symbols.md › class-fixed-value-is-a-static` · `:24` · `chatPath`
  is read by `ChatHttp` alone, in its base expression; the Applicability names that tsc limit only
  for a `Context.Service`'s `make`.
- **FALSE · F** · `design/naming-symbols.md › constant-names` (`as const` for literal objects) ·
  `:24` · `chatPath`.

### U8 `chat.queues.ts`, `chat.events.ts`
- **TWO-WAY · F** · `design/comments.md › workaround-is-labelled` · `chat.queues.ts:8-12` · the
  visibility is fitted to "Alchemy beta.88 caps one at 900 s" with no `WORKAROUND(` marker:
  working around a tool's limit, or a value set to it.
- **FALSE · F** · `design/naming-symbols.md › constant-names` (`as const`) ·
  `chat.queues.ts:12` (`replyDelivery`), `chat.events.ts:9` (`ids`).

### U9 `run-limit.model.ts` — none.

### U10 `user.model.ts`
- **FALSE · F** · `effect/failures.md › not-found-is-a-value-below-its-reader` and
  `effect/error-classes.md › error-an-operator-reads-has-a-message` ("a sentence naming its key") ·
  `:11-16` · the error carries and names no key; its comment gives the reason, which no rule
  admits.

### U11 `user.repository.ts`
- **TWO-WAY · S** · `design/naming.md` (`.repository`: "one table's … access") against the
  `.table` row ("a table with any it alone owns") · `:17-18,26,30` · one repository writes `users`
  and `credentials`.
- **TWO-WAY · S** · `drizzle/repositories.md › one-method-per-verb` · `:17-18` · `insert` and
  `insertCredential`, two methods of one verb, or one per table under the reading above.

### U12 `llm-price.repository.ts`
- **TWO-WAY · S** · `drizzle/repositories.md › one-method-per-verb` ("one method per verb over a
  where") · `:24,50-53` · `selectMany: () =>` takes no where; `naming-verbs.md`'s `list` (a store's
  read with no where) gives the store, and so its repository, a whole read.

### U13 `llm-usage.entity.ts`
- **FALSE · S** · `drizzle/where.md › repository-where-is-drizzles-filter` ("its key required
  (`Keyed`)") · `:16-19` · `SetRequired`, not `Keyed`, and the second branch requires no key; the
  entity's comment `:7-10` says why, and sweep #39 calls that reason stated.
- **FALSE · F** · `effect/core.md › utility-types-from-types` · `:11-13` ·
  `LlmUsageEntityFilter = Omit<…> & {…}` is not wrapped in `Types.Simplify`.

### U14 `workers.main.ts`
- **TWO-WAY · F** · `design/comments.md › comment-says-why` · `:10-17` · the doc narrates what the
  program does ("logged, then every queue … polled at once"), on an expression; part of it says
  why ("a failed poll ends the process").
- **TWO-WAY · F** · `design/naming-verbs.md` (`layer<Variant>`: "a program a variant's host runs
  (`<work><Variant>`)") and `effect/layers.md › layer-variant-is-a-static` · `:18-30` · the
  entry's program is assigned to no name.
- **FALSE · F** · `effect/style.md › effect-per-element-is-for-each` · `:20-23` ·
  `Effect.all(AppQueues.map(…), { concurrency: 'unbounded', discard: true })`, an effect per queue.

### U15 `chat.test-layer.ts` — none.
The inline `Layer.succeed(ChatContextTokensLimit, …)` (`:102`), r3's F14, passes today:
`constant-names` says "a layer read once is written where it is read".

### U16 `s3.client.ts`
- **FALSE · F** · `design/naming-verbs.md › verb-marks-the-kind-of-work` ("verb-first") ·
  `:171,173` · `head`, `url`.
- **FALSE · F** · `effect/composing.md › step-used-once-stays-in-its-flow` · `:289-302` ·
  `deleteBatch`, an arrow constant used once (`:308`).
- **TWO-WAY · F** · same rule · `:35-152,183` · statics of the unexported groups and `readBody`,
  `createUpload`, each used once; the rule's forms are a generator's statements or a named
  function expression, and whether a private group is a home it does not say (sweep #75
  `real: false`).
- **TWO-WAY · F** · `effect/core.md › module-named-for-the-value-or-the-purpose` · `:37-40` · native
  `.replace` and `charCodeAt` on a string; `Str.replace` takes a string replacement only
  (r3's check of `String.ts:267-270`), so the purpose clause admits it.
- **TWO-WAY · F** · `design/comments.md › workaround-is-labelled` · `:107-112` · a filter explained
  by a library's behaviour ("the transducer emits an empty group"); defect or intended, not checked.
- **TWO-WAY · F** · `design/comments.md › comment-says-why` (form) · `:225` against `:197` · a `//`
  line on a declaration in a body beside a `/** */` on another in the same function.
- **TWO-WAY · F** · `design/naming-symbols.md › constant-names` (camelCase) · `:203` · local
  `const PartNumber`, named for the AWS field it fills; whether "any other constant" covers a
  local the rule does not say.
- **TWO-WAY · F** · `effect/style.md › generator-stays-flat` (paragraphs) · `:199-214,221-222,233-239`.

### U17 `chat.table.ts`
- **TWO-WAY · S** · `drizzle/repositories.md › filter-in-the-where` ("a relation in the database
  (`ON DELETE CASCADE`)") · `:24-26` · `chats.user_id` references `users` with no delete action;
  the parenthesis reads as the required action or as an example.
- **TWO-WAY · S** · `design/minimal.md › one-definition-per-fact` · `:14-18` · `ChatContext` is
  also defined at `application/core/chat/domain/chat/chat.model.ts:25-29`, there with
  `headMessageId: MessageId`; a row's shape and a model's, or one fact twice behind a guard (the
  rule then asks for a `Decision:`).

### U18 `llm-price-policy.test.ts`
- **TRUE · F** · `effect/test-fixtures.md › fixture-variant-is-a-spread` ("a variant two files
  give one meaning moves into the area's fixture file") · `:10` · `sonnet` is identical in
  `llm-price-refresher.service.test.ts:22` and `llm-price-store.service.test.ts:18`
  (`git grep -n "claude-sonnet-5-5'\]" -- '*.test.ts'`). Sweep #33 `real: true` lists "sonnet x3";
  #109's verifier did not recheck it.

### U19 `chat-aggregator.service.test.ts`
- **TRUE · F** · `effect/test-support.md › test-code-at-the-bar-of-app-code` (one two files share
  lives in the testing folder) · `:31,33,44` · `withNewest`, `generating`, `runMoves` copied.
  Sweep #14.
- **FALSE · F** · `effect/tests.md › rule-once-at-its-lowest-seam` · `:81-92` · the retry table
  refuses a Run in work and a done Run, the edges `RunPolicy.ensureRetryable`'s own test holds.
- **TWO-WAY · F** · `effect/test-doubles.md › double-chosen-by-first-yes` (3: calls in a `Ref`) ·
  `:129-135,163-168` · snapshots pushed into a mutable array by the transaction's hook; sweep #10
  calls them a different job.
- **TWO-WAY · F** · `effect/test-writing.md › test-file-reads-top-down` ("never a bare tuple a
  comment explains") · `:141-144` · named objects, but their positions named only by comments.
- **TWO-WAY · F** · same rule ("one `<flow>` effect that runs the unit under test") · file · none;
  each case provides `layerChatTest` itself. An order of a file's parts, or a required part.
- **FALSE · F** · `design/naming-symbols.md › constant-names` (`as const`) · `:38` · `completion`.

### U20 `user.repository.e2e.ts`
- **FALSE · F** · `effect/test-writing.md › failure-compared-whole` · `:84-87,113-117,125-131` · a
  database's refusal asserted by `SqlError.isSqlError`, `reason._tag` and the cause's text.
- **FALSE · F** · same file › `test-file-reads-top-down` ("given, when (one call), then, a blank
  line between them") · `:30-33,45-50,62-66` · several calls as the when, given and when unseparated.

### U21 `run.entity.e2e.ts`
- **TRUE · F** · `design/naming.md` (`.e2e`: "each named for its source") · file · there is no
  `run.entity.ts`; the source is `run.table.ts`. Sweep #40, #105.
- **TRUE · F** · `effect/error-classes.md › one-name-per-failure` ("never … a schema alias") ·
  `:32` · `type RunRow = RunColumns`. Sweep #48 names this alias.
- **FALSE · F** · `effect/test-writing.md › failure-compared-whole` ·
  `:114-115,150-151,164-165,176-177,192-193,204-205,222-223`.
- **FALSE · F** · `test-file-reads-top-down` (blank lines, one call) ·
  `:97-100,108-110,147-148,157-160,171-172,183-184,199-200,211-212`.

### U22 `identity.handler.test.ts`
- **TRUE · F** · `effect/test-writing.md › failure-compared-whole` · `:111` ·
  `assert.deepStrictEqual(yield* response.json, { _tag: 'IdentityUnknownError' })`. Sweep #56.
- **FALSE · F** · `effect/layers.md › provide-from-the-nearest-dependency` · `:59-61` ·
  `Layer.provideMerge` of the server in a case that reads only `ApiClient`.
- **FALSE · F** · `design/naming-symbols.md › constant-names` (`as const`) · `:11,25,30`.
- **TWO-WAY · F** · `test-file-reads-top-down` ("one `<flow>` effect") · file.

### U23 `api.app.ts`
- **TRUE · F** · `design/comments.md › comment-says-why` (form: "`//` for one line") · `:64-66` ·
  a three-line `//` run between a doc and its class. Sweep #83.
- **FALSE · F** · `effect/functions.md › effectful-function-follows-llms` · `:46-56` ·
  `runAsRequestRoot` only wraps and returns `Effect.gen`, which `repos/effect/LLMS.md:51-60`
  tells to avoid.
- **FALSE · F** · `effect/errors-and-logs.md › one-purpose-per-combinator` (Applicability: a catch
  that ends the flow logs its outcome) · `:54` · bare `Effect.ignoreCause`; the doc `:43-44` says
  the logger inside the handler logged it.
- **FALSE · F** · `effect/composing.md › logic-in-a-generator-plumbing-piped` ("never called
  around the step") · `:83` · `HttpMiddleware.logger(routes)`.

### U24 `deploy-app.command.ts`
- **FALSE · F** · `effect/style.md › generator-stays-flat` (≤ 3 statements unbroken) · `:25-28`.

### U25 `apps/web/app/main.ts`
- **TWO-WAY · F** · `effect/failures.md › refused-operation-is-a-typed-failure` ("never a
  `throw`") · `:10-11` · a top-level throw before any effect runs; whether a missing mount point
  is "a refused operation". Sweep #73 `real: false`.
- **TWO-WAY · F** · naming of a host's program, as U14 · `:13-17`.

## 3. Missed: inside the units, no finding

| Unit | Spot | Source | Why no rule caught it |
|---|---|---|---|
| U4 | `llm-price-policy.ts:3-4` type and value imports split | sweep #16, #49 | no rule on import form |
| U7 | `chat.http.ts:52` the text's non-blank check absent from the contract | `roadmap.md:699-703` | no rule on what the OpenAPI document carries |
| U11 | `user.repository.ts:26,30,34` parameters annotated against the Shape | sweep #27, #42; `roadmap.md:684-686` | no rule on it |
| U12 | `llm-price.repository.ts:46` `select().limit(1)` beside `findFirst` | sweep #26 | `where.md` allows both query forms |
| U16 | `s3.client.ts:154` `S3Bucket` in a `.client` file | sweep #78 | no rule names a `.client` file's class |
| U20 | `user.repository.e2e.ts:52-53,68` `deepStrictEqual(x, Option.none())` | sweep #35 | `failure-compared-whole` binds failures only |
| U20 | `user.repository.e2e.ts:22` `UserRepositoryDatabaseTest` | sweep #35, #101 | `constant-names`' `<Service><Variant>` admits it |

Not counted, with the reason: #17 (numeric separators) and #97 (shared test layer) name
`chat.test-layer.ts:74,63` as the majority form, so the unit departs from nothing (r3 counted #17,
so its missed count is one higher on this rule); #24 names `llm-price.repository.ts:3` as the
majority form. `roadmap.md:755` (no pagination, a deferral of scale), `:577,767` (the reply queue's
dead letters and timeout, a flow's behaviour) and `:592` (the limit's 429 naming no chat, a product
deferral) cite these files but record no defect of their code.

## 4. What the counts say for the tier hypothesis

- The worst false readings by spread: `failure-compared-whole` on a driver's refusal (U20, U21;
  r3 counted 26 such lines repo-wide); `generator-stays-flat`'s blank-line clauses (U1, U2, U3,
  U16, U24); `constant-names`' `as const` (U7, U8, U19, U22), which 59 of 88 module-level object
  constants lack (`scratchpad/audit/tools/asconst.py`: 29 with, 59 without); a test body's
  given/when/then shape on e2e set-up (U20, U21).
- Tagged S among the 55 false or two-way findings: 8, in U1, U7, U11, U12, U13, U17. If every F
  finding failed the neighbour test, at most 19 units would be clean (25 less those 6). That is an
  upper bound from the tags alone; no neighbour test was run here.
- Rules of today that r3's consolidated set had trouble with pass here: the inline layer of a test
  (`constant-names`), the Lambda's `<App>AppLambda` constant, the `Data.TaggedError` comparison by
  `instanceOf` and `Struct.pick`. Today's rules miss what r3 caught on `Option.none()` comparisons.

## Unverified

- U7's tier tag S for an endpoint's operation name assumes a rename changes the generated client;
  not checked.
- `DatabaseClient.layerClientFromAurora` (`api.app.ts:30`) against `alchemy/alchemy.md ›
  lambda-init-acquires-nothing-disposable`: not opened, so no finding either way.
- Whether Stream's transducer emitting an empty group is a defect (U16 `:107-112`).
- Classing the ≤ 3-statement clause FALSE and the paragraph clause TWO-WAY is my reading; a
  reviewer who reads both as crisp moves 3 two-way findings to false (U1, U3, U16), one who reads
  both as judgement moves 3 false findings to two-way (U2, U3, U24). Neither changes which units
  are clean.
