# kn-data: database.md, aws.md, ai.md, glossary.md scored

Researcher `kn-data`, 2026-12-16. Tree `/Users/v/lab/app-template` on `docs/rules-cleanup`
(HEAD `7d7465eec5`), read-only. Facts and proposed verdicts; the owner decides.

**In short.**
- These four files (1,677 lines, `wc -l`) do reach the agent that writes code: among implementer
  subagents that edited a data or service file, 27 of 40 read `database.md`; among those that
  edited AWS/queue/runtime code, 40 of 52 read `aws.md`. They barely reach the reviewer: 24 of
  584 reviewer transcripts read `database.md`, 6 read `ai.md`, 41 the glossary (section 0).
  So a line that binds and lives only in a doc is applied by the implementer and not checked by
  the reviewer: the asymmetry the lab's goal is about.
- Three requirements bind only through a doc a rule links to: the constraint names and table
  rules (`database.md:48-76`, linked by `entities.md:26`), the single-`init` migration policy
  (`database.md:371-384`, linked by `repositories.md:19`), and "a word of the glossary means only
  what its entry says" (`name-and-body.md:30`, loaded on every `.ts`).
- The duplicates `libraries.md` named are confirmed line by line. They agree except on one
  point: `database.md:181-184` omits `DateTime` → `Date`, which the code
  (`kernel/data/data-where.ts:37-44`) and `where.md:34` have.
- Five stale statements found: `database.md:349` (a use case sends events, refuted by merged A3);
  `glossary.md:489-491` (a Controller runs the ask, refuted by merged A2);
  `glossary.md:245` names `SqsRecord`, which exists nowhere; `ai.md:115,204` name
  `AnthropicClient.layer` where the code calls `AnthropicClient.make`; `ai.md:114-116` gives
  10 minutes for every host, and `apps/workers/workers.layer.ts:35-36` says Node's `fetch` on
  Lambda cuts at 300 s.
- The glossary under the cascade: its domain words are 26 of 93 entries (Chat 16, Usage 10),
  `glossary.md:14-209`, 196 of 686 lines. The other 67 entries are the rule set's own vocabulary,
  which a portable rule set has to define itself.

## 0. Reach: how an agent gets to these files

**Links from instruction files** (`git -C /Users/v/lab/app-template grep -n '<file>.md' -- .claude '*CLAUDE.md'`):

| File | Linked from | Loaded when |
|---|---|---|
| database.md | `design/writes-and-sends.md:44` (#guards); `drizzle/entities.md:26` (#schema-and-entity-files); `drizzle/repositories.md:19` (#migrations); `drizzle/where.md:11` (#repositories); `effect/test-doubles.md:58` (#tests) | path-scoped: writes-and-sends `application/**`, `apps/**`; the three drizzle rules `kernel/data/**`, `application/*/*/data/**`, `application/*/*/services/**`; test-doubles `**/__tests__/**`, `**/__e2e__/**`, `apps/e2e/**`, `packages/testing/**` (each file's front matter, lines 1-7) |
| aws.md | `design/handlers.md:24` (#queues); `runtime/CLAUDE.md:20,24` (#the-local-stand-in), `:31` (#the-resources) | handlers.md path-scoped `application/**`, `apps/**`; `runtime/CLAUDE.md` when work is in `runtime/` |
| ai.md | **none** (confirmed: the grep prints nothing) | — |
| glossary.md | `.claude/CLAUDE.md:35` (names the file, as a "never create GLOSSARY.md" line); `design/layering.md:9-10,57` (#architecture-language); `design/name-and-body.md:30`; `effect/test-doubles.md:12` (#tests) | `.claude/CLAUDE.md` always; name-and-body `**/*.ts`; layering `application/**`, `apps/**`; test-doubles as above |

Skill steps: `.claude/skills/lab/SKILL.md:156` (test scenarios "in the glossary's words") and
`:209-210` (the wrap step moves terms to the glossary). No agent definition in `.claude/agents/`
names any of the four (`git grep -n -E 'database\.md|aws\.md|ai\.md|glossary' -- .claude/agents`:
no output). No instruction file uses an `@` import (`git grep -n -E '^@' -- '*CLAUDE.md' .claude/rules`:
only `repos/alchemy/CLAUDE.md:1`), so each link is a pointer the agent may open, not a load.

**What brings an agent to ai.md** (`git grep -n -E '(^|[^a-z-])ai\.md' -- . ':!docs/tickets' ':!repos'`):
- `docs/knowledge/architecture.md:258`: the `ChatAssistant` row links `[ai.md]`. architecture.md is
  the Map that the always-loaded `.claude/CLAUDE.md:9` links, so ai.md is two links away from
  a loaded file;
- `apps/workers/workers.layer.ts:33`: a code comment, "(`docs/knowledge/ai.md`)", read by anyone
  who edits the assistant's wiring;
- `README.md:277`, `docs/knowledge/tooling.md:133`, `docs/knowledge/decisions.md:1103`.

**Anchors other files link** (`git grep -h -o -E '<file>\.md#[a-z0-9-]+' -- . ':!docs/tickets' ':!repos' | sort | uniq -c`):
database.md #guards 7, #migrations 4, #repositories 3, #stuck-runs 3, #the-sends 3, #tests 2,
#entities-and-models 1, #schema-and-entity-files 1; nothing links #relations, #transactions,
#a-runs-life or #the-local-database. aws.md #the-local-stand-in 11, #queues 8,
#adding-a-resource 3, #the-resources 2, #files 1, #tests-on-docker 1, #when-the-stand-fails 1.
ai.md: no anchor linked. glossary.md #architecture-language 8, #usage 3, #tests 2.

**What agents actually read.** Source: `/Users/v/.claude/projects/-Users-v-lab-app-template`,
3,037 transcripts dated 2026-11-10 to 2026-12-16 (`stat` over `*.jsonl`): 37 main sessions, the
rest subagents, typed by their `.meta.json` `agentType`. Counted: a `Read` call on the file, or a
`Bash` command `cat|sed -n|head|tail|less|awk … docs/knowledge/<file>.md` with no pipe, `;`, `&`
or `>` between (script `tmp-kn-data/reads2.py`).

| Agent type (transcripts) | database.md | aws.md | ai.md | glossary.md |
|---|---|---|---|---|
| main (37) | 12 | 6 | 3 | 12 |
| implementer (361) | 102 | 144 | 40 | 113 |
| reviewer (584) | 24 | 28 | 6 | 41 |
| researcher (542) | 45 | 53 | 13 | 43 |
| workflow-subagent (989; role unknown) | 149 | 93 | 50 | 179 |

Implementers whose transcript **edits** the doc's area, and how many of those read the doc
(`tmp-kn-data/cnt2.py`; areas: data/service files; `packages/aws/`, `runtime/`, `queues/`;
`kernel/llm/`, `adapters/`, `chat-context`; any `.ts` for the glossary):
database 27 of 40, aws 40 of 52, ai 6 of 9, glossary 67 of 183.

Reading: the implementer follows the link in most data and AWS tasks; the reviewer almost never
does. A requirement that only a doc states is therefore applied by one side and unchecked by the
other.

## 1. database.md (417 lines, 13 units)

Kinds: **F** project fact, **R** requirement that binds, **W** why, **L** library fact (✓ checked
here against `repos/`, ✗ asserted), **H** history.

| Unit (lines) | Reach | Kind | Duplicates / problems | Verdict |
|---|---|---|---|---|
| Intro 1-13 | — | F (code map) | — | keep |
| Schema and entity files 15-76 | entities.md:26 (path-scoped) | F; **R**: constraint names `<table>_<column>_check`, `_index`, `_<predicate>_index` (51-53); check never stricter than the brand (48-50); a rule across rows is a partial unique index (54-56); a desc index states its null order (57-59); a key states its delete action, no-action deliberate under a sum (60-66); owner copied, held by a pair key (67-73); a link in one key, never an array (74-76); L ✓ "Drizzle's `desc()` indexes nulls last": `repos/drizzle/drizzle-orm/src/pg-core/columns/common.ts:550-553,566-569` (default `nulls: 'last'`, `desc()` sets only `order`), drizzle 1.0.0-rc.6; L ✗ uuidv7 needs Postgres 18 | entities.md:23-32 states three of these (partial index, pair key, check no stricter) and sends the names here; the rest bind only here | **move requirement to a rule** (entities.md), keep this app's constraint names as the doc's examples |
| Entities and models 78-127 | none from instructions | F; R (insert takes the full row 82-84; one level deep 84-85; a second stored form brings a mapper 118-119) | 99-116 restate row-codec.md (below) | **merge**: 99-116 → one link to row-codec.md; requirements → entities/models rules |
| Relations 129-150 | none (no anchor link anywhere) | L ✗ (a relation joins on equality, holds no order, renders `limit 1`; a relational query aliases its table); R (never a nested `with`; order a `one` relation by the read) | `where.md:11` sends readers to #repositories for "the alias of a relational query", which is here at 148-150 | **fix** where.md:11's anchor; requirement → repositories.md `one-shape-per-entity` |
| Repositories 152-227 | where.md:11 | F (`Where.encode`, `Keyed`, `DbFilter.encode`, `SelectOptionsOf`); R restated | 172-192 and 218-227 restate where.md (below), with one disagreement; 160 restates layering `store-owns-its-records` ("no port between"); 163 `DbQuery.orDie` | **merge** into where.md and repositories.md; keep a project-fact pointer to the helpers |
| Guards 229-282 | writes-and-sends.md:44 (7 links in all) | W + F (worked cases); R restated | 231-235 ≈ repositories `write-returns-void`; 261-266 ≈ writes-and-sends `no-lock-in-the-process` (agree: check first, accept the overshoot); 267-276 ≈ row-codec `update-passes-changed-fields` (below) | **keep** as the why with worked cases; delete restated requirement lines |
| Transactions 284-306 | none from instructions | F (`Transaction.layer` over `SqlClient.withTransaction`, `packages/db/db-transaction.ts:15`; a `run` in a `run` is a savepoint, its e2e `packages/db/__e2e__/db-transaction.e2e.ts`); R restated (one way to open; S3 outside; SQS after the commit) | ≈ writes-and-sends `writes-in-one-transaction`, repositories `write-is-one-statement`; agrees with merged A4 Side B (a use case opens none) | **keep** the fact, link the rules |
| A Run's life 308-325 | none | F (state diagram) | — | keep |
| Stuck Runs 327-338 | aws.md, roadmap (3 links) | F + W (no sweep: age cannot tell a dead Run) | roadmap queue-events repeats the four causes (roadmap-memory.md:58) | keep (the one home) |
| The sends 340-358 | 3 doc links | F; R (send after the commit) | ≈ writes-and-sends `send-after-commit`; **349 "A `Messager`, or the use case over it, sends its events"**: the clause merged A3 deletes elsewhere (code: all sends in `ChatMessager`, `application/use-cases/` absent) | **fix** (drop "or the use case over it"); requirement stays in the rule |
| Migrations 360-391 | repositories.md:19 (Applicability defers to it) | F (two `make` targets, CI strict, Biome skip); **R**: one `init` until a deployed database holds data, never a second migration (377-384); commit `migration.sql` with `snapshot.json` (375) | binds only here | **move requirement to a rule** (repositories.md); keep the targets |
| The local database 393-405 | none | F | repeats aws.md:44-55, 95-100, 128-129 (pool per invocation, certificate unchecked) | **merge** into aws.md |
| Tests 407-417 | test-doubles.md:58 | R (a guard has its case in a repository suite; an entity e2e checks only what the schema refuses) + F (`DatabaseClientTest`, `flipSqlError`) | ≈ test-doubles `mock-a-leaf-only` | **merge** the requirement into the rule; keep the helpers as facts |

### The duplicates libraries.md named, line by line

**database.md:99-116 ↔ row-codec.md:11-32 (`rows-through-row-codec`).**
- Both: a service codes rows through `RowCodec`'s statics taking the model (`decodeOne`/
  `decodeMany`, `makeInsert`/`makeUpdate`). database.md:102-105 = row-codec.md:13-14.
- Both: the insert variant makes the id and both times (database.md:107; row-codec.md:17-18, 23);
  the update moves `updatedAt` (database.md:107-108; row-codec.md:18-19).
- The example, database.md:111-116, is row-codec.md:27-32 with `Chat` for `Order`. Both carry
  the lone `flatMap` on a `yield*` that merged A17 replaces.
- row-codec.md alone: never `SchemaCodec` at the call, never `new <Model>` with a hand-made id
  or time, the totals exception. database.md alone: the model as the codec of its row
  (`OptionFromNullOr`, the `DateTime…FromDate` fields).
- **They agree.**

**database.md:172-192 ↔ where.md:21-40 (`service-where-is-model-values`, `where-encoded-once`).**
- Model values alone: database.md:172-174 ≈ where.md:23-24. `WhereValue<T>`: 184-185 ≈ 24. A key
  and an owner required: 174-177 ≈ 24-25. A narrowing is an absent key: 177-178 ≈ 25-26.
- Encoding: none → `{ isNull: true }`, a list → `{ in }`, a range → `{ gte, lte }`
  (database.md:182-184 ≈ where.md:33-34). Every field a condition, never a record whole:
  185-186 ≈ 35-36. A read by two keys takes a where per key: 187-189 ≈ 37-38. Operators in one
  function: 189-190 ≈ 37.
- **Disagreement:** database.md:184 says "any other value stays itself". where.md:34 adds
  "a `DateTime` its `Date`, alone or as a range's bound", and the code does that
  (`kernel/data/data-where.ts:37-44`: `Match.when(DateTime.isDateTime, … DateTime.toDateUtc)`).
  database.md is the stale copy.
- database.md alone: 190-192 (an `undefined` field is refused by `exactOptionalPropertyTypes`, an
  empty where by the key).

**database.md:218-227 ↔ where.md:14-19 (`repository-where-is-drizzles-filter`).**
- `Keyed<TableFilter<…>, <Name>Columns, '<key>'>` (database.md:218-219 = where.md:16, type at
  `packages/db/db-filter.ts:16`). A relational query takes it as is; a core-builder statement
  takes `DbFilter.encode(<table>, where)` (221-222 = 17-18).
- database.md alone: an empty filter matches no row (`` sql`false` ``, `packages/db/db-filter.ts:35`);
  Drizzle throws on `null` and `undefined`.
- **They agree.**

**database.md:267-276 ↔ row-codec.md:34-43 (`update-passes-changed-fields`).**
- Both: write only the changed fields under the same `where`, so a rival's column keeps its value
  (database.md:268-269, 274-276 ≈ row-codec.md:36-39).
- row-codec's Applicability (the whole record under a status `where`) is database.md:245-252.
- database.md alone: `RequireAtLeastOne` (270) and the rename case (272-274).
- **They agree.**

## 2. aws.md (369 lines, 9 units)

| Unit (lines) | Reach | Kind | Duplicates / problems | Verdict |
|---|---|---|---|---|
| Intro 1-9 | — | F | — | keep |
| The local stand-in 11-172 | runtime/CLAUDE.md:20,24; 11 links in all | F (stage, modes, floci, Lambdas, Router, `.alchemy/app.env`); L ✓ with path:line: `@aws-sdk/*` left out (`repos/alchemy/packages/aws/src/Lambda/FunctionBundle.ts:185`), a Config read at the plan becomes a secret (`repos/alchemy/packages/alchemy/src/Platform.ts:612-633`), a `Redacted` env goes to SSM (`repos/alchemy/packages/aws/src/Lambda/Function.ts:1893-1919`, comment at 1906), `runBunDevWatcher` (`repos/alchemy/packages/alchemy/src/Cli/exec.ts:196`), Alchemy `2.0.0-beta.88` (`repos/alchemy/packages/alchemy/package.json:3`); L ✗ upstream issues #3753, #4079/#4092, #4082, #2197; H ("fixed by #4092 in a later release", 63) | its two binding lines (one URL direction; never set `ALCHEMY_FLOCI_IMAGE`) are already in runtime/CLAUDE.md:18-26 | keep (the reference runtime/CLAUDE.md leans on); trim the history |
| When the stand fails 173-182 | 1 doc link | F (runbook) | — | keep |
| The resources 184-205 | runtime/CLAUDE.md:31 | F; W (a renamed queue deletes the old pair with its messages) | the binding side is runtime/CLAUDE.md:30-33 and naming-messages `deployed-message-keeps-its-wire` | keep |
| Adding a resource 207-221 | 3 doc links | F (procedure); **R** "a bucket … with a rule that aborts incomplete multipart uploads" (209-210), found in no rule (`git grep -n -i multipart -- .claude/rules`: no output) | overlaps architecture.md › Add a database, bucket or queue client | keep the procedure; **move requirement to a rule** (alchemy.md) |
| Files 223-246 | 1 doc link | F (code no app provides); L ✗ (presign, path-style host); H ("since attachments were removed") | — | keep, trimmed; delete with `FileRepository` if that is ever decided |
| Queues 248-355 | handlers.md:24 ("why"); 8 links | F (`MessageQueue`, `Queues`, tsc refusals); W; L ✓ `ReportBatchItemFailures` default for SQS (`repos/alchemy/packages/aws/src/Lambda/EventSourceMapping.ts:126-131`), 900 s cap (`…/Lambda/InvocationDeadline.ts:138`); numbers ✓ in code (15 and 2 minutes, `application/core/chat/queues/chat.queues.ts:12,33`; 1 s, 10 messages, `packages/aws/queue/queue-poll.ts:159-161`; timeout a minute below, margin 10 s, `runtime/templates/lambda-worker.template.ts:62-63`) | restates handlers `message-handled-once`, naming-messages `event-names`, writes-and-sends `send-after-commit` | keep as the why; delete restated requirement lines |
| Tests on Docker 357-369 | 1 doc link | F | overlaps tooling.md › Tests | keep, or merge into tooling.md |

## 3. ai.md (205 lines, 9 units)

Reach for every unit: none from an instruction file (section 0). Read by 40 of 361 implementers.

| Unit (lines) | Kind | Problems | Verdict |
|---|---|---|---|
| Intro 1-22 | F (code map); L ✓ "unstable" (`repos/effect/packages/effect/src/ai/LanguageModel.ts:12`, `@stability unstable`; effect 4.2.1) | 20-22 restates core.md `api-checked-against-the-vendored-source` (libraries.md:50) | keep; link the rule |
| The request 24-51 | F; L ✓ `output_config` (`repos/effect/packages/ai/anthropic/src/AnthropicLanguageModel.ts:82`); L ✗ the package folds two user messages into one | — | keep |
| The context and its cut 53-99 | F + W (a rare, large cut keeps the cache); numbers ✓ (0.8 `chat-context-policy.ts:4`, 0.3 `chat-context-tokenizer.ts:14`, `chats.context` `kernel/data/chat/chat.table.ts:29`) | overlaps the glossary's Context | keep |
| Request settings per purpose 101-116 | F (✓ 16 000 / 8 000 / 1 000, effort `low`: `chat-assistant.llm.ts:110,117,123-124`); gotcha (title model and `thinking: disabled`, also in `workers.layer.ts:31-33`) | **114-116:** "`transformClient` on `AnthropicClient.layer`": the code calls `AnthropicClient.make({ apiKey, transformClient })` inside `Layer.effect` (`kernel/llm/llm.client.ts:35-44`). "Anthropic's requests wait up to 10 minutes": the 10 minutes are a `BunFetchRequestInit` (`llm.client.ts:21-24`); `apps/workers/workers.layer.ts:35-36` says Node's `fetch` on Lambda cuts at 300 s | **fix** |
| Each request's usage 118-153 | F | overlaps glossary › Usage (linked 3 times) | keep |
| Failures and retries 155-172 | F + W; L ✓ `isRetryable` (`repos/effect/packages/effect/src/ai/AiError.ts:122`) | 170-172 restates error-classes `failed-record-keeps-its-text` (libraries.md:118) | keep; link the rule |
| The finish reason 174-180 | F; L ✓ `StructuredOutputError` exists (`repos/effect/packages/effect/src/ai/LanguageModel.ts`) | — | keep |
| Prompt caching 182-196 | L ✗ vendor facts (prices, the 512-token floor), not checkable in `repos/` | — | keep, citing the vendor page |
| Modules left unused 198-205 | W (rejected alternatives) | **204** "set once, on `AnthropicClient.layer`": same stale name as 115 | **fix** |

## 4. glossary.md (686 lines, 93 entries)

All 93 entries were read whole. Headings: `grep -oE '^\*\*[^*]+\*\*' glossary.md` gives 93,
"Aggregate" twice (the verb and DDD's). By section (`awk` over `^## ` and `^\*\*`):
Chat 14-135 (16), Usage 136-209 (10), Architecture language 210-553 (47), Queues 554-607 (7),
Tests 608-662 (9), Observability 663-686 (4).

### 4.1 Code symbols that no longer exist

Script `tmp-kn-data/syms.py`: every backticked identifier, `git grep -F` over the code (no docs,
`.claude` or `repos`). Result: 124 tokens, 104 found. The 20 misses checked by hand:
- **Dead: `SqsRecord` (glossary.md:245).** The code has `SqsEvent` with anonymous `Records`
  (`packages/aws/queue/sqs-event.ts:4-6`). Alchemy's type is `SQSRecord` (3 hits in
  `repos/alchemy`). No `SqsRecord` anywhere.
- Exist under another form: `AppQueues.handle` (`.handle(…)` chained on `Queues.make`,
  `apps/queues/queues.ts:29-31`); `Chat.run` (`chat.model.ts:57`); `Run.status` (`run.model.ts:89`);
  `RedrivePolicy` (`redrivePolicy`, `runtime/templates/sqs-queue.template.ts:24`).
- Library: `UnimplementedError` (`repos/effect/packages/effect/src/Layer.ts`); `url.port`.
- Meant to be absent: `RequestIdentity` (an `_Avoid_` name); `OrderPlaced`, `ShipOrder`,
  `<PastVerb>` (neutral examples); file-name patterns.

Same script on the other files: database.md 162 tokens, 145 found, misses all library names,
SQL words or file names. aws.md 127 tokens, 103 found, misses checked in `repos/alchemy` or the
neutral example. ai.md 75 tokens, 68 found, misses are library names and the `AnthropicClient.layer`
above.

### 4.2 Stale meaning and links

- **Domain service, 489-491:** "or a Controller, which may also run its owner's acts … (the ask
  of a user's chat)". `UserChatController` has no `ask` or `retry`
  (`application/core/chat/services/facade/user-chat-controller.service.ts:29-46`); the api mocks
  `ChatMessager` beside it (`apps/api/__tests__/testing/api.test-layer.ts:5,54`). This is merged
  A2, and this line is missing from A2's edit list. **fix**.
- **Line 11:** "The verbs a name opens with and the file suffixes: naming.md". naming.md is
  "Naming: files" (`naming.md:6`); the verbs are in `naming-verbs.md`. **fix** the link.
- **Missing entry:** no "Run limit" (`grep -n -i 'run limit' glossary.md`: no output), though
  `RunLimitPolicy` exists (`application/core/chat/__tests__/domain/run-limit/run-limit-policy.test.ts:8`).
  This is roadmap R15 (matrix-memory-roadmap.md:288).
- **Plan inside a definition:** Telemetry backend (682-686) holds a plan ("once the roadmap's
  `aws-deployment` wires it"): history/plan, not a definition.

### 4.3 Terms defined a second time in a rule

How found: `git grep -i -w` of each term over `.claude/rules` (counts in `tmp-kn-data`), then the
definitional rule read. Each pair agrees unless marked.

| Glossary entry | Second definition | Agree? |
|---|---|---|
| Service role 330-336 (the 12 roles) | `design/service-roles.md:11-40` (same pattern, the same 12 rows) | yes |
| Controller 338-343 | `service-roles.md` table row and `#one-controller-per-aggregate` | yes; Domain service 489-491 does not (4.2) |
| Store 261-265 | `design/layering.md:31-46` `store-owns-its-records` | yes |
| Aggregator 400-405 | `layering.md:54-65` `aggregator-writes-its-models` | yes |
| Move 442-447 | `design/domain-rules.md:12-22` `status-move-is-a-pure-transition` | yes, same `runs.update(run, yield* RunMove.start(run))` form |
| Rule 420-425 | `domain-rules.md:24-34` `rule-is-a-pure-function` | yes |
| Policy 434-440, State 427-432 | `drizzle/model-rules.md:16-19` | yes |
| Use case 379-386 | `design/use-cases.md:9-20` | yes; use-cases.md:11-12 carries the A3 clause the glossary does not |
| Facade 323-328 | `design/modules.md:35-43` | yes |
| Event 559-566 | `design/naming-messages.md:11-22` `event-names` | yes, same `OrderPlaced`, not `ShipOrder` example |
| Template 539-547, Instance 549-552 | `design/naming.md:47-48` (`.template`, `.resource` rows) | yes |
| Fake 627-634, Mock 636-640, Leaf 622-625 | `effect/test-doubles.md:16-31` `double-chosen-by-first-yes`, `:52-58`; `design/naming-symbols.md:68` | yes |
| Fixture 658-661 | `effect/test-fixtures.md:22-24` `fixture-variant-is-a-spread` | yes |
| Guard 457-461 | `service-roles.md:22-23` ("the glossary's Guard is a check by configuration") | yes; a restatement with a pointer |

### 4.4 What the naming rules take from the glossary

- `design/name-and-body.md` (`paths: **/*.ts`, so loaded on every TypeScript task), the rule that
  heads every naming rule (`name-and-body.md:18-19`):
  - item 1, lines 24-26: "a glossary term that holds one (a handler) passes";
  - item 2, lines 28-30: "A word of the glossary means only what its entry says". This makes the
    glossary binding on every name, and it reaches the agent only as a link.
- `design/service-roles.md:22-23`: Guard names no role, by the glossary's Guard.
- `naming.md`, `naming-groups.md`, `naming-messages.md`, `naming-symbols.md` and `naming-verbs.md`
  link no glossary entry (`grep -n -i glossary .claude/rules/design/naming*.md`: no output). They
  still use words in the glossary's project sense. Count over the five files (`grep -o -i -w`):
  Entry 10, Handler 9, Kernel 8, Package 7, Store 7, Template 7, Part 5, Fake 3, Recorder 2. A
  reader without the glossary has to guess "part", "entry", "kernel", "package", "template",
  "fake", "recorder".
- Reviewer transcripts that opened the glossary: 41 of 584 (section 0). So item 2 is checkable
  by the reviewer in about 7% of reviews.

### 4.5 Per-section verdicts

| Section | Kind | Verdict |
|---|---|---|
| Chat (16), Usage (10) | domain words: project facts, each with its library sense to keep apart (Run vs `run`, Message vs queue message, Context vs Effect's `Context`, Usage vs `RunUsage`) | **keep**; add Run limit; code symbols in an entry are the parts that go stale |
| Architecture language (47) | the rule set's vocabulary (Part, Entry, Unit, Store, Aggregator, Policy, Move, Util, Port, Adapter, Facade, Service role, Controller, Use case, Handler, Template, Instance, …), 14 defined again in a rule (4.3); 5 DDD context-map terms (Published language … Anti-corruption layer) used by no rule but "published" once (`naming-symbols.md:35`) | **move** each to the rule that uses it, or to a portable vocabulary file of the rule set; **fix** Domain service; keep only project bindings (`kernel/`, `packages/`, `runtime/templates/`) as project facts |
| Queues (7) | Initialized is domain; Event, Queue message, Queue, Send, Worker, Handling are vocabulary plus this app's `AppQueues` | split: Initialized stays; the rest as Architecture language |
| Tests (9) | rule vocabulary; test-doubles.md:11-12 links here for Mock, Fake, leaf, area, library seam | **move** into test-doubles.md's header (portability-tests-drizzle-alchemy.md:178 proposes the same) |
| Observability (4) | project facts; Telemetry and Telemetry backend appear in no rule | keep; drop the roadmap clause |

### 4.6 What an agnostic rule set still needs from the project

Under the owner's cascade, a portable rule speaks of `<Model>`, `<Actor>`, "a record", "a
command". To apply it, the agent needs from the project only:
1. **The domain nouns and verbs** and their banned synonyms, the input of name-and-body item 2:
   the Chat and Usage sections, 26 entries in 196 lines (`glossary.md:14-209`), plus
   Initialized. Without code symbols and cross-references an entry is a term, one or two
   sentences and an `_Avoid_` line. Estimate (not measured): about 3-4 lines each, so 80-110 lines.
2. **Where a word collides with a library's word** in this stack (Run/`run`, Message/queue
   message/`Prompt.MessageEncoded`, Context/`Context.Service`, Record/SQS record, Layer/a
   module's layers, Template/`templateDatabase`): one sentence per collision, already the last
   sentence of each entry.
3. **The project's bindings of the vocabulary**: which folder is the kernel, a part, a package,
   a template. These belong in the project's map (architecture.md), not in the glossary.

So the project part is small: the 26-27 domain entries, about a third of the file's lines today
and less once trimmed. The other 67 entries are vocabulary the rule set itself must carry.

## 5. Corrections to the earlier research

- `merged.md` §5 lists these files as "never scored". This file scores them.
- `libraries.md:265` says database.md:172-180 restates `service-where-is-model-values` "almost
  word for word", and `:264`/`:317` say 218-227 restates it. Confirmed. One disagreement:
  database.md:184 omits `DateTime` → `Date` (`data-where.ts:37-44`; where.md:34).
- `merged.md` A3's edit list (use-cases.md:11-12, composition.md:40-42, layering.md:77-78) misses
  `database.md:349` ("A `Messager`, or the use case over it, sends its events").
- `merged.md` A2's edit list misses `glossary.md:489-491` (a Controller runs "the ask of a user's
  chat").
- `where.md:11` sends "the alias of a relational query" to database.md › Repositories; it is in
  › Relations (database.md:148-150).
- `portability-tests-drizzle-alchemy.md:178` says the test words are "defined only in
  glossary.md". They are also defined in use: test-doubles.md:16-31 defines Mock (`Layer.mock`)
  and the fake's `Ref` in its own steps.

## 6. Unverified

- Whether Claude Code follows a Markdown link by itself: assumed not (only `@` imports load). Not
  checked against Claude Code's docs in this run.
- Node's `fetch` cut at 300 s on Lambda (`workers.layer.ts:35-36`) and Bun's 360 s
  (`llm.client.ts:21`): taken from code comments, not run.
- aws.md:347 "below AWS's 1,800 s": Alchemy's own comment says Lambda's limit is 900 s
  (`Function.ts:437`).
- Upstream issue numbers in aws.md and the Anthropic facts in ai.md (Sonnet 5.5 rejects disabled
  thinking, the 512-token floor, prices): not checkable in `repos/`.
- Transcript counts: only `Read` calls and plain `cat|sed -n|head|tail|less|awk` commands are
  counted. A path inside a longer chain, a `grep` hit or a skill that inlines a file is missed.
  `workflow-subagent` (989) has no role. The rules' text changed over 2026-11-10 to 2026-12-16,
  so the counts mix several states of the links.
- The 3-4 lines per trimmed domain entry is an estimate.
